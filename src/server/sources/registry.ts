/**
 * Semua sumber data yang boleh dipakai, beserta lisensinya (SPEC.md bagian 14).
 * Sumber yang tidak terdaftar di sini tidak boleh dipakai.
 * Halaman web yang dikutip AI di chat hanya tampil sebagai tautan dan tidak disimpan, jadi tidak didaftarkan.
 */
export const SOURCES = {
  hmrc_uk: {
    name: "HMRC UK Trade Info",
    homepage: "https://www.uktradeinfo.com/",
    attribution: "Contains public sector information licensed under the Open Government Licence v3.0.",
    licenceUrl: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/",
  },
  comtrade: {
    name: "UN Comtrade",
    homepage: "https://comtradeplus.un.org/",
    attribution: "Source: UN Comtrade",
    licenceUrl: "https://comtradeplus.un.org/Policy",
  },
} as const;
