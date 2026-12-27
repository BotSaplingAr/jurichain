// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title JuriChain - penjurian lomba transparan dengan skema commit-reveal
/// @notice Kelompok 3 CTJ483 Pengembangan Aplikasi Blockchain, Telkom University Jakarta.
///         Juri mengirim hash nilai (commit) lebih dulu, lalu membuka nilai aslinya (reveal)
///         setelah tahap commit ditutup. Juri tidak bisa saling melihat nilai, dan tidak bisa
///         mengubah nilai setelah melihat nilai juri lain.
contract JuriChain {
    enum Status { DIBUAT, PENDAFTARAN, PENILAIAN_COMMIT, PENILAIAN_REVEAL, DIUMUMKAN, SENGKETA }

    uint256 public constant NILAI_MAKS = 10000; // 100,00 dengan 2 angka desimal
    uint256 public constant MAKS_KRITERIA = 6;

    struct Profil {
        string nama;
        string institusi;
        bool ada;
    }

    /// @dev Masukan buatLomba dikemas dalam struct supaya tidak "stack too deep".
    struct LombaInput {
        string nama;
        string kategori;
        string ringkasan;
        string aturan;
        string hadiah;
        uint8 kuorum;
        uint64 batasPendaftaran;   // jadwal rencana (unix time), hanya informasi
        uint64 tanggalPengumuman;  // jadwal rencana (unix time), hanya informasi
        string[] kriteria;
        uint8[] bobot;             // persen, total harus 100
    }

    struct Lomba {
        uint256 id;
        string nama;
        string kategori;
        string ringkasan;
        string aturan;
        string hadiah;
        address penyelenggara;
        Status status;
        uint8 kuorum;
        uint256 jumlahKarya;
        uint64 batasPendaftaran;
        uint64 tanggalPengumuman;
        uint256 dibuatPada;
        bytes32 hashAturan;        // keccak256 aturan, dikunci saat pendaftaran dibuka
    }

    struct Karya {
        uint256 id;
        address peserta;
        string judul;
        string deskripsi;
        string tautan;             // link berkas (Drive / IPFS / GitHub)
        bytes32 hashBerkas;        // keccak256 isi berkas, bukti keaslian
        uint256 totalNilai;
        uint8 jumlahReveal;
        uint256 dikumpulkanPada;
    }

    uint256 public jumlahLomba;
    mapping(address => Profil) private profil;
    mapping(uint256 => Lomba) private lomba;
    mapping(uint256 => string[]) private namaKriteria;
    mapping(uint256 => uint8[]) private bobotKriteria;
    mapping(uint256 => address[]) private daftarJuri;
    mapping(uint256 => mapping(address => bool)) public isJuri;
    mapping(uint256 => mapping(uint256 => Karya)) private karya;
    mapping(uint256 => mapping(address => uint256)) public karyaMilik; // 0 = belum kumpul

    // lombaId => karyaId => juri => data
    mapping(uint256 => mapping(uint256 => mapping(address => bytes32))) public commitNilai;
    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public sudahReveal;
    mapping(uint256 => mapping(uint256 => mapping(address => uint256))) public nilaiJuri;

    event ProfilDiperbarui(address indexed akun, string nama, string institusi);
    event LombaDibuat(uint256 indexed idLomba, address indexed penyelenggara, string nama, uint8 kuorum);
    event AturanDiubah(uint256 indexed idLomba, bytes32 hashAturan);
    event JuriDitetapkan(uint256 indexed idLomba, address indexed juri);
    event TahapBerubah(uint256 indexed idLomba, Status dari, Status ke);
    event KaryaDikumpulkan(uint256 indexed idLomba, uint256 indexed idKarya, address indexed peserta, bytes32 hashBerkas);
    event NilaiDikomit(uint256 indexed idLomba, uint256 indexed idKarya, address indexed juri, bytes32 hashCommit);
    event NilaiDiungkap(uint256 indexed idLomba, uint256 indexed idKarya, address indexed juri, uint256 nilai);
    event SengketaDiajukan(uint256 indexed idLomba, uint256 indexed idKarya, address indexed peserta, string alasan);
    event SengketaSelesai(uint256 indexed idLomba, string catatan);

    error BukanPenyelenggara();
    error BukanJuri();
    error TahapSalah(Status sekarang, Status seharusnya);
    error LombaTidakAda();
    error KaryaTidakAda();

    modifier lombaAda(uint256 idLomba) {
        if (idLomba == 0 || idLomba > jumlahLomba) revert LombaTidakAda();
        _;
    }

    modifier hanyaPenyelenggara(uint256 idLomba) {
        if (msg.sender != lomba[idLomba].penyelenggara) revert BukanPenyelenggara();
        _;
    }

    modifier hanyaJuri(uint256 idLomba) {
        if (!isJuri[idLomba][msg.sender]) revert BukanJuri();
        _;
    }

    modifier padaTahap(uint256 idLomba, Status s) {
        if (lomba[idLomba].status != s) revert TahapSalah(lomba[idLomba].status, s);
        _;
    }

    // ------------------------------------------------------------------ profil

    function aturProfil(string calldata nama, string calldata institusi) external {
        require(bytes(nama).length > 0, "nama kosong");
        profil[msg.sender] = Profil(nama, institusi, true);
        emit ProfilDiperbarui(msg.sender, nama, institusi);
    }

    function getProfil(address akun) external view returns (Profil memory) {
        return profil[akun];
    }

    // ------------------------------------------------------------------ penyelenggara

    function buatLomba(LombaInput calldata d) external returns (uint256 id) {
        require(bytes(d.nama).length > 0, "nama kosong");
        require(d.kuorum >= 1, "kuorum minimal 1");
        require(d.kriteria.length > 0 && d.kriteria.length <= MAKS_KRITERIA, "jumlah kriteria 1-6");
        require(d.kriteria.length == d.bobot.length, "kriteria dan bobot tidak sepadan");
        uint256 total;
        for (uint256 i = 0; i < d.bobot.length; i++) {
            require(d.bobot[i] > 0, "bobot harus > 0");
            total += d.bobot[i];
        }
        require(total == 100, "total bobot harus 100");

        id = ++jumlahLomba;
        Lomba storage l = lomba[id];
        l.id = id;
        l.nama = d.nama;
        l.kategori = d.kategori;
        l.ringkasan = d.ringkasan;
        l.aturan = d.aturan;
        l.hadiah = d.hadiah;
        l.penyelenggara = msg.sender;
        l.status = Status.DIBUAT;
        l.kuorum = d.kuorum;
        l.batasPendaftaran = d.batasPendaftaran;
        l.tanggalPengumuman = d.tanggalPengumuman;
        l.dibuatPada = block.timestamp;
        for (uint256 i = 0; i < d.kriteria.length; i++) {
            namaKriteria[id].push(d.kriteria[i]);
            bobotKriteria[id].push(d.bobot[i]);
        }
        emit LombaDibuat(id, msg.sender, d.nama, d.kuorum);
    }

    /// @notice Aturan hanya bisa diubah sebelum pendaftaran dibuka.
    function ubahAturan(uint256 idLomba, string calldata aturan)
        external
        lombaAda(idLomba)
        hanyaPenyelenggara(idLomba)
        padaTahap(idLomba, Status.DIBUAT)
    {
        lomba[idLomba].aturan = aturan;
        emit AturanDiubah(idLomba, keccak256(bytes(aturan)));
    }

    function tetapkanJuri(uint256 idLomba, address juri)
        external
        lombaAda(idLomba)
        hanyaPenyelenggara(idLomba)
        padaTahap(idLomba, Status.DIBUAT)
    {
        require(juri != address(0), "alamat kosong");
        require(juri != lomba[idLomba].penyelenggara, "penyelenggara tidak boleh jadi juri");
        require(!isJuri[idLomba][juri], "sudah jadi juri");
        isJuri[idLomba][juri] = true;
        daftarJuri[idLomba].push(juri);
        emit JuriDitetapkan(idLomba, juri);
    }

    /// @notice Memajukan lomba ke tahap berikutnya sesuai urutan state machine.
    function majukanTahap(uint256 idLomba) external lombaAda(idLomba) hanyaPenyelenggara(idLomba) {
        Lomba storage l = lomba[idLomba];
        Status dari = l.status;
        if (dari == Status.DIBUAT) {
            require(daftarJuri[idLomba].length >= l.kuorum, "juri kurang dari kuorum");
            l.status = Status.PENDAFTARAN;
            l.hashAturan = keccak256(bytes(l.aturan)); // aturan dikunci
        } else if (dari == Status.PENDAFTARAN) {
            require(l.jumlahKarya > 0, "belum ada karya");
            l.status = Status.PENILAIAN_COMMIT;
        } else if (dari == Status.PENILAIAN_COMMIT) {
            l.status = Status.PENILAIAN_REVEAL;
        } else if (dari == Status.PENILAIAN_REVEAL) {
            l.status = Status.DIUMUMKAN;
        } else {
            revert("tidak ada tahap berikutnya");
        }
        emit TahapBerubah(idLomba, dari, l.status);
    }

    function selesaikanSengketa(uint256 idLomba, string calldata catatan)
        external
        lombaAda(idLomba)
        hanyaPenyelenggara(idLomba)
        padaTahap(idLomba, Status.SENGKETA)
    {
        lomba[idLomba].status = Status.DIUMUMKAN;
        emit SengketaSelesai(idLomba, catatan);
        emit TahapBerubah(idLomba, Status.SENGKETA, Status.DIUMUMKAN);
    }

    // ------------------------------------------------------------------ peserta

    function kumpulkanKarya(
        uint256 idLomba,
        string calldata judul,
        string calldata deskripsi,
        string calldata tautan,
        bytes32 hashBerkas
    ) external lombaAda(idLomba) padaTahap(idLomba, Status.PENDAFTARAN) returns (uint256 idKarya) {
        require(!isJuri[idLomba][msg.sender], "juri tidak boleh ikut lomba");
        require(msg.sender != lomba[idLomba].penyelenggara, "penyelenggara tidak boleh ikut");
        require(karyaMilik[idLomba][msg.sender] == 0, "sudah mengumpulkan karya");
        require(bytes(judul).length > 0, "judul kosong");
        idKarya = ++lomba[idLomba].jumlahKarya;
        karya[idLomba][idKarya] = Karya(idKarya, msg.sender, judul, deskripsi, tautan, hashBerkas, 0, 0, block.timestamp);
        karyaMilik[idLomba][msg.sender] = idKarya;
        emit KaryaDikumpulkan(idLomba, idKarya, msg.sender, hashBerkas);
    }

    function ajukanSengketa(uint256 idLomba, string calldata alasan)
        external
        lombaAda(idLomba)
        padaTahap(idLomba, Status.DIUMUMKAN)
    {
        uint256 idKarya = karyaMilik[idLomba][msg.sender];
        require(idKarya != 0, "hanya peserta");
        require(bytes(alasan).length > 0, "alasan kosong");
        lomba[idLomba].status = Status.SENGKETA;
        emit SengketaDiajukan(idLomba, idKarya, msg.sender, alasan);
        emit TahapBerubah(idLomba, Status.DIUMUMKAN, Status.SENGKETA);
    }

    // ------------------------------------------------------------------ juri

    /// @notice Tahap 1: kirim hash = keccak256(idLomba, idKarya, nilai, salt, alamatJuri).
    ///         Boleh diganti selama tahap commit masih berjalan.
    function kirimCommit(uint256 idLomba, uint256 idKarya, bytes32 hashCommit)
        external
        lombaAda(idLomba)
        hanyaJuri(idLomba)
        padaTahap(idLomba, Status.PENILAIAN_COMMIT)
    {
        if (idKarya == 0 || idKarya > lomba[idLomba].jumlahKarya) revert KaryaTidakAda();
        require(hashCommit != bytes32(0), "hash kosong");
        commitNilai[idLomba][idKarya][msg.sender] = hashCommit;
        emit NilaiDikomit(idLomba, idKarya, msg.sender, hashCommit);
    }

    /// @notice Tahap 2: buka nilai asli. Kontrak menghitung ulang hash dan mencocokkan.
    function revealNilai(uint256 idLomba, uint256 idKarya, uint256 nilai, bytes32 salt)
        external
        lombaAda(idLomba)
        hanyaJuri(idLomba)
        padaTahap(idLomba, Status.PENILAIAN_REVEAL)
    {
        if (idKarya == 0 || idKarya > lomba[idLomba].jumlahKarya) revert KaryaTidakAda();
        require(!sudahReveal[idLomba][idKarya][msg.sender], "sudah reveal");
        require(nilai <= NILAI_MAKS, "nilai di luar rentang");
        bytes32 c = commitNilai[idLomba][idKarya][msg.sender];
        require(c != bytes32(0), "belum commit");
        require(hitungCommit(idLomba, idKarya, nilai, salt, msg.sender) == c, "hash tidak cocok");

        sudahReveal[idLomba][idKarya][msg.sender] = true;
        nilaiJuri[idLomba][idKarya][msg.sender] = nilai;
        Karya storage k = karya[idLomba][idKarya];
        k.totalNilai += nilai;
        k.jumlahReveal += 1;
        emit NilaiDiungkap(idLomba, idKarya, msg.sender, nilai);
    }

    // ------------------------------------------------------------------ baca data

    function hitungCommit(uint256 idLomba, uint256 idKarya, uint256 nilai, bytes32 salt, address juri)
        public
        pure
        returns (bytes32)
    {
        return keccak256(abi.encodePacked(idLomba, idKarya, nilai, salt, juri));
    }

    function getLomba(uint256 idLomba) external view lombaAda(idLomba) returns (Lomba memory) {
        return lomba[idLomba];
    }

    function getKriteria(uint256 idLomba) external view returns (string[] memory nama, uint8[] memory bobot) {
        return (namaKriteria[idLomba], bobotKriteria[idLomba]);
    }

    function getJuri(uint256 idLomba) external view returns (address[] memory) {
        return daftarJuri[idLomba];
    }

    function getKarya(uint256 idLomba, uint256 idKarya) external view returns (Karya memory) {
        if (idKarya == 0 || idKarya > lomba[idLomba].jumlahKarya) revert KaryaTidakAda();
        return karya[idLomba][idKarya];
    }

    /// @return rataRata skor rata-rata (2 desimal), 0 jika belum memenuhi kuorum
    /// @return jumlahReveal banyak juri yang sudah membuka nilai
    /// @return sah true jika jumlahReveal >= kuorum
    function lihatSkor(uint256 idLomba, uint256 idKarya)
        external
        view
        returns (uint256 rataRata, uint8 jumlahReveal, bool sah)
    {
        Karya storage k = karya[idLomba][idKarya];
        jumlahReveal = k.jumlahReveal;
        sah = jumlahReveal >= lomba[idLomba].kuorum && jumlahReveal > 0;
        rataRata = sah ? k.totalNilai / jumlahReveal : 0;
    }
}
