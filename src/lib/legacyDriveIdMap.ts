/**
 * Table de migration automatique des anciens IDs Google Drive (v1 & v2, supprimés / HTTP 404)
 * vers les nouveaux IDs actifs vérifiés HTTP 200 du Drive « PrepaSciences_Organise ».
 * Utilisée par coursesStore.ts pour réparer automatiquement le cache localStorage
 * (prepasciences_courses_db_v8) et les lignes Supabase sans perdre les ajouts du professeur.
 */
import { ModuleCoursBlock } from "@/types/courses";
import { getDriveImageUrls } from "./driveUtils";

export const LEGACY_DRIVE_ID_MAP: Record<string, string> = {
  // ── Migrations v1 -> v3 (PrepaSciences_Organise) ──
  "13E4XVUfG_9qhKkPUHj22U0SZXcs-YkV6": "16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK", // Site/sup/Cours/Cours complet/électronique/electr.pdf
  "1iM7YxwyBKkIDLv1SBYmfJHc7QgSNHxjf": "1SSGNCrI8dKFy0Pfk6FY3bEgfqtW_1sv_", // Site/sup/Cours/Cours résumé/cours_résumé.pdf
  "1bua37-sdAoCzxTZlZeDTrIdZ9NMyc-c-": "1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt", // Site/sup/Cours/Cours complet/Thermodynamique/thermodynamique.pdf
  "1zYe4Rhy3vnx8af57zkroLgGflWFCn0L4": "1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL", // Site/sup/Cours/Cours complet/Mécanique/mecanique_complet.pdf
  "1osVzESQuM2FeoF-gDTZova3nPuBdF0u3": "1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO", // Site/sup/Cours/Cours complet/Optique géomètrique/OptiqueGeoem.pdf
  "1cCXZC130ZRRkysF5U0bLjBEcwHImVRRp": "1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE", // Site/sup/Cours/Cours complet/Électromagnétisme/electromagnetisme.pdf
  "1D2ZHT8AA9MuKc3C7w_W45dSDa9yuZogb": "1YgEMY3tNsiAYBgbM2lJPeNQly4o6x9HQ", // Site/sup/Tds/électronique/Circuits électrique dans l'ARQS/elect1.pdf
  "1Cxm5r_BtXbB3WzDmFhSMk6oz-qsGH0ck": "1vGrKZbQlsuKEhQtInHAr3IGFlwmKVzxo", // Site/sup/Tds/électronique/Circuits électrique dans l'ARQS/corr_elec1.pdf
  "1btgmDBTLrQeZzrt2UVDzQQMUQ2WEqGj0": "1kT1VzsQLUjxQg3U7g-6QcaI6irVQV3yF", // Site/sup/Tds/électronique/Ponts diviseurs et théorèmes généraux en électrocinétique/elect2.pdf
  "1TSW-I3j7H1oZj5q8nslc4IHS00CH5B7B": "1RBcpHXZnTiN-2b1Dn5B4RKn-nWNgkhYB", // Site/sup/Tds/électronique/Ponts diviseurs et théorèmes généraux en électrocinétique/corr_elec2.pdf
  "1b5cbAk5lO_6oQx85BH0qH98SS0JRmW1K": "1lpIaqbEFiDPtyHpcEoirYoDI5fRQebi4", // Site/sup/Tds/électronique/Régime transitoire (RC, RL, RLC)/elect3.pdf
  "14Un7bcRT9R00TxaLqotS2mUGkT1dXEvf": "1hOrVG5tS9nEhFc-yYb7PUsw431p5NRE3", // Site/sup/Tds/électronique/Régime transitoire (RC, RL, RLC)/corr_elec3.pdf
  "1Ruh1qrMyc35fdR4mAwZfXhlXaKwNteYd": "1K8BoWMrZ79GNRCShN3jyKKl8SnKeVznM", // Site/sup/Tds/électronique/Circuits linéaires en régime sinusoïdal forcé/elect4.pdf
  "1stqe72c06KKZKZNK7CoGpo50tVj5gG7L": "1lvvMNHHaZZgKnw3F40L3AckV8tC4tIBf", // Site/sup/Tds/électronique/Circuits linéaires en régime sinusoïdal forcé/corr_elec4.pdf
  "1z94tn8tbyvDwbyNaPrBt8fY4JQ8H8R1T": "1jq7t-KOboiScunpVHI0El2hJ7eOP2UkU", // Site/sup/Tds/électronique/Filtrage linéaire/elect5.pdf
  "1UMigQjwpc9d-imuK-1h-Cubtvu1wx1Ii": "15Zskn9DpCPZeCSNaw0Kma7WYgYW__WDX", // Site/sup/Tds/électronique/Filtrage linéaire/corr_elec5.pdf
  "19M85Se07HPHA2KAfEmR4ntfMGJDrOFsr": "1wHXVaFMlHegIKIapiPKgURosIC3ByQSL", // Site/sup/Tds/électronique/Amplificateur opérationnel/elect6.pdf
  "1DpNpKTzYHaVEL_4xR4PrHje86knmSoDY": "1CVVo1LSjLHGko9KHieWebWYc_kwrk3N2", // Site/sup/Tds/électronique/Amplificateur opérationnel/corr_elec6.pdf
  "1Wwb0NvfHGoxcE0BPfHISgiUIx262nKwm": "1aoAZI2cnGwfBJIdpsargPkQCGIsecQZa", // Site/sup/Tds/Thermodynamique/Système thermodynamique à l'équilibre/Td1_therm.pdf
  "1JXlkZoYWiHEvtJ7BkhiTRl3bmgQX99Hb": "1yw7NqWzOYMy6ZSgqtbfqEtB1mpdRnhrV", // Site/sup/Tds/Thermodynamique/Système thermodynamique à l'équilibre/td1_therm-corr.pdf
  "1yM2mXAWW2UJy3SZeJpcKYvGlbHV6SJTQ": "1BUkON08kWAJaRdukyfHtdrHhMk4SUQqF", // Site/sup/Tds/Thermodynamique/Statique des fluides/Td2_therm.pdf
  "1MCdBZp_6BjxiBH6kOKwdXcO1VIKziZrm": "1fBgnt12V5d9QKF8NGYyiAuESObl8bxGf", // Site/sup/Tds/Thermodynamique/Statique des fluides/td2_thermCorr.pdf
  "1WIPmbnh7VjcNL6loYL3iV74Fz7Rrt2zB": "1ihIKAYDiwJP4W9QRURuMS51gZ5MONPai", // Site/sup/Tds/Thermodynamique/premier principe de la thermodynamique/Tdthermo.pdf
  "1Tb73ITXLgGEXhRmjPY26Z451I6vrWOAr": "1WnuZIPir8vY1qSqUxu-lGOwgFiyiyG-K", // Site/sup/Tds/Thermodynamique/premier principe de la thermodynamique/correctionTD.pdf
  "1Cf6iOMrsFTuchuW7kXpcKsSgrj6NXtEV": "1D9VknbaqFGargiwADMIE4SYSxFZNWb9A", // Site/sup/Tds/Thermodynamique/second principe de la thermodynamique/Tdthermo.pdf
  "1AzRFM3w8tZF7VwX7sk62XtufNQvlrWu-": "1yw8dSR75s5oLywTES8x2UGoL5Y5nbknf", // Site/sup/Tds/Thermodynamique/second principe de la thermodynamique/correctionTD.pdf
  "1z2vU1CzVpmT9VMda4sJFJv3WB18GA60O": "1ChZ7fE7g3UBmB55j1b90403z0n9q4tbC", // Site/sup/Tds/Thermodynamique/Machines thermiques/MachineThermique.pdf
  "1N8z0V68GxIhrQlpTGd0oII_mx_EwvRC_": "1bMQkVKU0NBaWDIQ7UEm7YtlNNICTRTR3", // Site/sup/Tds/Thermodynamique/Machines thermiques/correc_MachineTD.pdf
  "19EwT7Iwvjq4fn5h0ReXWJLcQmB_PsywF": "1u_AueUWwL9IYF6C4y6W8oJCY04f1J-A9", // Site/sup/Tds/Thermodynamique/changement de phase d'un corps pur/TransistionPhase.pdf
  "1G5sqqfWXjsWPSTmr-uNfDxdFdaQV3ajQ": "1RMS9jOhHf3xw4bTYu8Z5dnhwD1ZFEHs4", // Site/sup/Tds/Thermodynamique/changement de phase d'un corps pur/correctionTd5_thermo.pdf
  "1z6j35LrvGJSFjyhzFwvD-cGExgUKtSX7": "1miwTY0S3G-A0Q_O7--kbVc3iJwiWeXA9", // Site/sup/Tds/Mécanique/Cinématique du point matériel/mec1.pdf
  "1awu2xV3NtP9V7kAVsxNrZmBwpQ1D0P7O": "1Wl4NxyDH4tntqG4OEJnxYniPdk42QZWE", // Site/sup/Tds/Mécanique/Dynamique du point matériel/mec2.pdf
  "16V7hrpr3n7yRmvzc8wI9lD7UKF9hh1Ft": "1SvhBN53D6Yw_1mZkax1b5HjbTM9JU-eW", // Site/sup/Tds/Mécanique/Aspect énergétique de la dynamique du point matériel/mec3.pdf
  "1yxB_dYYZJu9RnCfVRWALIbAvG4JRFB3C": "1MVQCyp0UlSreMRPQzKTybTdqmUVT27eJ", // Site/sup/Tds/Mécanique/Théorème du moment cinétique/mec4.pdf
  "1yOL0NVR3J_317ROACaQlqK3YR3ZY3PWj": "1GHeEEAhtnciJ_i3yAg3_npTJntXCJz6n", // Site/sup/Tds/Mécanique/Forces centrales/mec5.pdf
  "1c7q1bi5OMAIay-f1_c_xqg4JCFNUw-mH": "1TzDfO9vchPimQJ6HdCWA3083ZtexlEDK", // Site/sup/Tds/Mécanique/Changement de référentiel/TDRefNonGal.pdf
  "1iAGffnI1qbdxwGyTAi1JYuGFaKDLBsH4": "1AbTyHyVyCeqYSyTSTqioKPpMjl6v2qPN", // Site/sup/Tds/Mécanique/Changement de référentiel/correctionTD.pdf
  "11Ax0w7Eh5ZtHNl2DCKJEqnZUXve4qR9g": "1l5ch_Mcg7VD8Ns_SSnyLwWj6Rz4ym9J_", // Site/sup/Tds/Optique géomètrique/Les lois de l'optique géométrique/optG.pdf
  "1XNI_L3JI3GIAXbG82uFpfmM86LIoJS-c": "1b55wsdFEeaBx_YbBJHZDIo9dmUQqv1m0", // Site/sup/Tds/Optique géomètrique/Formation des images et instruments d'optique/optG.pdf
  "1TyN8Nyfi_5V3haPG95gIJ39TGKO4AqsV": "1TG3Cs2c0D7E28NJVGPYudfyj-kb_Ca3u", // Site/sup/Tds/Électromagnétisme/Électrostatique/Electrostatique.pdf
  "1Sf0OyjR2yPrn6MVmEOEJnR23tsT3u66c": "1pz0QNJhshzgEu-bmYkOb8e4867VLAPeb", // Site/sup/Tds/Électromagnétisme/Électrostatique/correc_Electrostatique.pdf
  "1MPhYLRuchVRW7DpdK6RR9NoPAZvrm4gi": "11cfGWWTqmFLd5yoOPvsuD5RA-9kofOY9", // Site/sup/Tds/Électromagnétisme/Magnétostatique/magnétostatique_Td.pdf
  "1E8g6asTIpylOuz6QhgxUDRp_kB5js0L4": "11Xi3oeCv2Ssf65eUt2tXqfm0gETYz2us", // Site/sup/Tds/Électromagnétisme/Magnétostatique/correc_magnétostatique.pdf
  "1WfX9-CoNGUvIQ1BCAH-YRBjwrSqvxTyN": "1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo", // Site/spé/electronique/electr.pdf
  "1Cps5Q9bXojoRF-Px2rLMQtqunXz9pd7H": "1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP", // Site/spé/électromagnétisme/electromagnetisme.pdf
  "14GnKieXWwiJ9BQowxkx1s36RQtCIGCNt": "1hLTf4KE6Zu9efEdtEA1yKyl9GLjy_QQ2", // Site/spé/Optique ondulatoire/Optique_ondulatoire.pdf
  "1i-njaWdT6HN9uRRMXsfSHgz0vu21n_Pa": "1GwosJTWJojXQ4g5AE8fWs6t-CdHyqVVn", // Site/spé/Thermodynamique/thermodynamique2.pdf
  "1R5MSxKUKLu7DihUyi85FbYeOUjgAsOmY": "1YPJGKYVI6Np_lWabFGxQkLLkVtBzJX0F", // Site/spé/Physique des ondes/Physique des ondes.pdf
  "16vt_GRsFEgrQzpRnOZIeyuD5uBdHuU2G": "1Nxj6Huyzj6XSuSfxgwIybwXpyEQEIzfp", // Site/spé/Physique quantique/Physique quantique.pdf
  "1NPZxjL3QCNWkQtUfyeoOVhfB7nXqk4Sx": "1j2U0ey-yZjOWKXkqT2e0JdqRZQEOZ5sk", // Site/Livres/Tout en un/Physique - PSI - Tout en un - J'int_gre (Proetudes.blogspot.com).pdf
  // ── Migrations v2 -> v3 (PrepaSciences_Organise) ──
  "1skMdQrO91YjipjWSZrxlMvIHE3iCEzAc": "16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK", // Site/sup/Cours/Cours complet/électronique/electr.pdf
  "1gTE1aj2ffdwHrro3-QIGcYLLnpmMlfUj": "1SSGNCrI8dKFy0Pfk6FY3bEgfqtW_1sv_", // Site/sup/Cours/Cours résumé/cours_résumé.pdf
  "1F5L27IFx8XZQENpMTLucRi8I_1d6JIwa": "1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt", // Site/sup/Cours/Cours complet/Thermodynamique/thermodynamique.pdf
  "1qzQxaSV8mz9YWWeyopDV1mxhx2cRZNKR": "1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL", // Site/sup/Cours/Cours complet/Mécanique/mecanique_complet.pdf
  "1UD0yH9UgARDl6kzplGdVwyUsD6vp5BRH": "1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO", // Site/sup/Cours/Cours complet/Optique géomètrique/OptiqueGeoem.pdf
  "1TyWHCN095dR6VKonMrGh3UFsE6smHpeG": "1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE", // Site/sup/Cours/Cours complet/Électromagnétisme/electromagnetisme.pdf
  "1APic59fSLXzCECOcl1_78UcgLckttq_a": "1YgEMY3tNsiAYBgbM2lJPeNQly4o6x9HQ", // Site/sup/Tds/électronique/Circuits électrique dans l'ARQS/elect1.pdf
  "1bZ3lIJ5adOs27wXseV4dhLgRxXiRewSF": "1vGrKZbQlsuKEhQtInHAr3IGFlwmKVzxo", // Site/sup/Tds/électronique/Circuits électrique dans l'ARQS/corr_elec1.pdf
  "1L60xbS9IHvGM3xaTLAfRKLX5hgDoumnT": "1kT1VzsQLUjxQg3U7g-6QcaI6irVQV3yF", // Site/sup/Tds/électronique/Ponts diviseurs et théorèmes généraux en électrocinétique/elect2.pdf
  "1aewISrv9VU_FtAQxryTOHDfy-OL3Wd1R": "1RBcpHXZnTiN-2b1Dn5B4RKn-nWNgkhYB", // Site/sup/Tds/électronique/Ponts diviseurs et théorèmes généraux en électrocinétique/corr_elec2.pdf
  "1k0_AaN9ORMy0q1SMgcaEeSh8wka3AuN4": "1lpIaqbEFiDPtyHpcEoirYoDI5fRQebi4", // Site/sup/Tds/électronique/Régime transitoire (RC, RL, RLC)/elect3.pdf
  "1wwzIsWenV1ExuOf2TjNf14lKII7Nkl08": "1hOrVG5tS9nEhFc-yYb7PUsw431p5NRE3", // Site/sup/Tds/électronique/Régime transitoire (RC, RL, RLC)/corr_elec3.pdf
  "1ribPdZne7hJAO5QE47X6lBBDtS0EC6V3": "1K8BoWMrZ79GNRCShN3jyKKl8SnKeVznM", // Site/sup/Tds/électronique/Circuits linéaires en régime sinusoïdal forcé/elect4.pdf
  "1uHpuHT1OqhL-LrZmO4vhmJ3pWxgR-8MX": "1lvvMNHHaZZgKnw3F40L3AckV8tC4tIBf", // Site/sup/Tds/électronique/Circuits linéaires en régime sinusoïdal forcé/corr_elec4.pdf
  "1f1pAE9BbkgK5o1biiaYxoW05yH0uTCY_": "1jq7t-KOboiScunpVHI0El2hJ7eOP2UkU", // Site/sup/Tds/électronique/Filtrage linéaire/elect5.pdf
  "1qDwd04EgPxdL8MswSLk3179LYunWYRm3": "15Zskn9DpCPZeCSNaw0Kma7WYgYW__WDX", // Site/sup/Tds/électronique/Filtrage linéaire/corr_elec5.pdf
  "17TanZ1JPGDUpnqE5pdZffN_3aDp0Qf0n": "1wHXVaFMlHegIKIapiPKgURosIC3ByQSL", // Site/sup/Tds/électronique/Amplificateur opérationnel/elect6.pdf
  "1uv1eOUEiYM5vAMHLbH-inWwjE5SiC03q": "1CVVo1LSjLHGko9KHieWebWYc_kwrk3N2", // Site/sup/Tds/électronique/Amplificateur opérationnel/corr_elec6.pdf
  "1CPNQdkXH_eBSClBndUYbvBfdUWYMrdGZ": "1aoAZI2cnGwfBJIdpsargPkQCGIsecQZa", // Site/sup/Tds/Thermodynamique/Système thermodynamique à l'équilibre/Td1_therm.pdf
  "11qVWfFoO0c39O8Q-QqIxXpo6afDGzNof": "1yw7NqWzOYMy6ZSgqtbfqEtB1mpdRnhrV", // Site/sup/Tds/Thermodynamique/Système thermodynamique à l'équilibre/td1_therm-corr.pdf
  "1Oonvb23fnT-JMYnpbembsozdkpykhPoQ": "1BUkON08kWAJaRdukyfHtdrHhMk4SUQqF", // Site/sup/Tds/Thermodynamique/Statique des fluides/Td2_therm.pdf
  "1e-sYzG5_cn288ncY6TBc2OqZGG3_l8WQ": "1fBgnt12V5d9QKF8NGYyiAuESObl8bxGf", // Site/sup/Tds/Thermodynamique/Statique des fluides/td2_thermCorr.pdf
  "1Rf0JRuZ-LuCFojzmJ0ZUtDBL_gpeA-M9": "1ihIKAYDiwJP4W9QRURuMS51gZ5MONPai", // Site/sup/Tds/Thermodynamique/premier principe de la thermodynamique/Tdthermo.pdf
  "1O9BQNNduYafZo1zQFwlS8HLJTmW1aIiE": "1WnuZIPir8vY1qSqUxu-lGOwgFiyiyG-K", // Site/sup/Tds/Thermodynamique/premier principe de la thermodynamique/correctionTD.pdf
  "1FTafqh5jAcUU0JRcIzKxmUQCfil3pNN5": "1D9VknbaqFGargiwADMIE4SYSxFZNWb9A", // Site/sup/Tds/Thermodynamique/second principe de la thermodynamique/Tdthermo.pdf
  "1M8v1Vij-cjnfqFleceNM6I8nnWDWx3Nr": "1yw8dSR75s5oLywTES8x2UGoL5Y5nbknf", // Site/sup/Tds/Thermodynamique/second principe de la thermodynamique/correctionTD.pdf
  "1MRGtQTfunje34i2l6bZP8VPgal53Yqvo": "1ChZ7fE7g3UBmB55j1b90403z0n9q4tbC", // Site/sup/Tds/Thermodynamique/Machines thermiques/MachineThermique.pdf
  "1iN8TqZGKb0u6dgVZxOE12b8KvO_KHXY_": "1bMQkVKU0NBaWDIQ7UEm7YtlNNICTRTR3", // Site/sup/Tds/Thermodynamique/Machines thermiques/correc_MachineTD.pdf
  "1ZlhkxfAoWvFkp08SCyHB0bPIZjZHhNga": "1u_AueUWwL9IYF6C4y6W8oJCY04f1J-A9", // Site/sup/Tds/Thermodynamique/changement de phase d'un corps pur/TransistionPhase.pdf
  "1mtp2jufo93E_jJDzT7pedjXupBpW15s7": "1RMS9jOhHf3xw4bTYu8Z5dnhwD1ZFEHs4", // Site/sup/Tds/Thermodynamique/changement de phase d'un corps pur/correctionTd5_thermo.pdf
  "199gUV1jCB_BcsxbZB3QS3a7sYmNOI443": "1miwTY0S3G-A0Q_O7--kbVc3iJwiWeXA9", // Site/sup/Tds/Mécanique/Cinématique du point matériel/mec1.pdf
  "1NLz81qTBf9Wn78noC8G8Tk3aL7o6K5Zd": "1Wl4NxyDH4tntqG4OEJnxYniPdk42QZWE", // Site/sup/Tds/Mécanique/Dynamique du point matériel/mec2.pdf
  "1t4piJaRKps_00_PHJvaY3aIyGnXF_aTK": "1SvhBN53D6Yw_1mZkax1b5HjbTM9JU-eW", // Site/sup/Tds/Mécanique/Aspect énergétique de la dynamique du point matériel/mec3.pdf
  "1X7Id2hQRTvnx4orjuRTGvOe9kKcjhkDD": "1MVQCyp0UlSreMRPQzKTybTdqmUVT27eJ", // Site/sup/Tds/Mécanique/Théorème du moment cinétique/mec4.pdf
  "1R_54UdKy6-VQsPwABRIhaq5o31AsYdEk": "1GHeEEAhtnciJ_i3yAg3_npTJntXCJz6n", // Site/sup/Tds/Mécanique/Forces centrales/mec5.pdf
  "1dNjO6BN6iedHWltyPp4xckyJel9E8Cg2": "1TzDfO9vchPimQJ6HdCWA3083ZtexlEDK", // Site/sup/Tds/Mécanique/Changement de référentiel/TDRefNonGal.pdf
  "1HP52B_t4tgRQV9kNdZMm4vI28FshYuNx": "1AbTyHyVyCeqYSyTSTqioKPpMjl6v2qPN", // Site/sup/Tds/Mécanique/Changement de référentiel/correctionTD.pdf
  "1cdNuKT21Jj1m5Fm_IRiESGWOQ73Ql__J": "1l5ch_Mcg7VD8Ns_SSnyLwWj6Rz4ym9J_", // Site/sup/Tds/Optique géomètrique/Les lois de l'optique géométrique/optG.pdf
  "19LG39GKxfvYNhTEAKnGjMO2KvrxHMWXo": "1b55wsdFEeaBx_YbBJHZDIo9dmUQqv1m0", // Site/sup/Tds/Optique géomètrique/Formation des images et instruments d'optique/optG.pdf
  "1ou2dKv8FhSMulgkBk7tV9ddv4U_eUb8i": "1TG3Cs2c0D7E28NJVGPYudfyj-kb_Ca3u", // Site/sup/Tds/Électromagnétisme/Électrostatique/Electrostatique.pdf
  "19gtiBjCkT3tHHl8-ZAiccYcY5jubrder": "1pz0QNJhshzgEu-bmYkOb8e4867VLAPeb", // Site/sup/Tds/Électromagnétisme/Électrostatique/correc_Electrostatique.pdf
  "1XXVKUNVStEg7rn3_pBQ4SV46j3KVBYKA": "11cfGWWTqmFLd5yoOPvsuD5RA-9kofOY9", // Site/sup/Tds/Électromagnétisme/Magnétostatique/magnétostatique_Td.pdf
  "1RYWzwH1_ShRF84M6cSG2BlD5veAAQiyU": "11Xi3oeCv2Ssf65eUt2tXqfm0gETYz2us", // Site/sup/Tds/Électromagnétisme/Magnétostatique/correc_magnétostatique.pdf
  "1zMpbIPVGdkvPy-dpeOCfsxXYPIk9zBFk": "1sTBwycycDc59A8GwTSZs6iw8k1XIUgWo", // Site/spé/electronique/electr.pdf
  "1qscYC4cRyJmWqcbns-O6zYRSm_YUcxTh": "1ykXxuyiMNxbYMrpsf5E6XmJiDOaYrnAP", // Site/spé/électromagnétisme/electromagnetisme.pdf
  "1zxwPgysTg41Xdi2BB1HDZ4Ja5vBCWM-h": "1hLTf4KE6Zu9efEdtEA1yKyl9GLjy_QQ2", // Site/spé/Optique ondulatoire/Optique_ondulatoire.pdf
  "1BUbvS8PVntiWm36CSkCZrOezKncdtZY3": "1GwosJTWJojXQ4g5AE8fWs6t-CdHyqVVn", // Site/spé/Thermodynamique/thermodynamique2.pdf
  "1mb_34Nf__tMzYDX7JGuwluSA1RuhV5zS": "1YPJGKYVI6Np_lWabFGxQkLLkVtBzJX0F", // Site/spé/Physique des ondes/Physique des ondes.pdf
  "1j4vcSVhiScS9Y9vqP99Rydmf4y94Ager": "1Nxj6Huyzj6XSuSfxgwIybwXpyEQEIzfp", // Site/spé/Physique quantique/Physique quantique.pdf
  "1lSHvIGbh-hmoWddMAlCrfM0di_4pVKRp": "1j2U0ey-yZjOWKXkqT2e0JdqRZQEOZ5sk", // Site/Livres/Tout en un/Physique - PSI - Tout en un - J'int_gre (Proetudes.blogspot.com).pdf
  // ── Migrations Ressources update (temp Déc 2026) -> PrepaSciences_Organise (permanent) ──
  "10iNGv8QvvP-ZxQVKm9DAOyjnry88z-VP": "16tTjBS1Az8HZztX2qliAzAeYtRUg5FkK",
  "1fqVTDI-RjbnvFZH2JmmZAwZToDLcNKLb": "1E55jnO_Uu0JJq5UXSdB_F9kZZuszvxzt",
  "1V8EPRce19pH9FORXNJ0El8a6cd7_Hyle": "1l6jQpZ1hDkqn9e70R-c876TrAhraWDaL",
  "1qY95uFP11qjAtAhk_RIYLhmEhm66nikZ": "1yq-mfP2tWqRHvk4TG7iAYu90kVuQyNXO",
  "1rwDSWJzoIHpEjj5x2eiUzn_TlF7JbP1a": "1IXFL4x4WRXmseqj3QpjGGyigOEgUetfE",
  "1m4obkqGXGAcm8ohzhfXw4rF5_8fg93De": "1l5ch_Mcg7VD8Ns_SSnyLwWj6Rz4ym9J_",
  "1wzD05KNnPTgMs1fJsd34G-rcrpMBPtlG": "1b55wsdFEeaBx_YbBJHZDIo9dmUQqv1m0",
  "1502xyPdY98HspmLsUKodGNNof-OPi2CM": "1VcNEfQZNDb5jrV2Q_K6fXkEBK9Uo8uNO",
  "1lPHDmSg7tTzQfxsUc8q1UDCovhmgooGY": "1aoiyPkvZyCnv5543yKKJ_EDNAob9apvo",
  "1IYUwtk93ZdHNA88X1PyRk4x6fW-RFoQ7": "1wvDJSD6tYuBbWBNwlr8VCXdjESQqV7Ki",
  "1r-tAlo2XAvWLEvHFso26JdE8uc8YXgoq": "1n0TOYoEPGAt7ZKkTDKpwOqLCFPqKfSNl",
  "16eCvnJuoNxOpnmlqRAOLvYawhr8Wsczh": "1AioTufxcRLmW_S0KXnXmgAiVrxHBPaoG",
  "1r3YR0USLjZnZ8VbJNlhUja-qLDzczm8P": "1RhLpGKLS5Wjt3oY4owmvKhZ_fHb3g4sD",
  "1kMw95V04jofovj8ahQhQrOO90YEge8jo": "1T3m4mojqPN5z0Af3yMAZXoiuZ6SjtCDP",
  "17tDjNRfpPoZ_e3TBFA4je33dW30oQ1Ou": "1Bnwt0PmdbjagxB6exVKCTJQeGnJ2_R88",
  "1SX3qACzjBwo3Mn51DW4AKnOvtIc7gYCX": "1KbCHBTpobGqhWw2yeQ5e9h7PePbNR0q2",
  "1oIFIZUcJ4rzDK6c7tTvBgsXZzhGR3Eh-": "10gkllOXDtV2m6U0o37LbpNhAhQgEuu1f",
  "1x1Q3i0fFgWiZl1sJ9uW0ShUFUC4epV9Z": "1trASlbyq8yI8Ak5Vnt_EGfWZpwOc3lW0",
  "1aYoqbd7Av0eL3L9jtZ50vKLF_k3Jpzle": "13KqBNBunrZ_e8VB6pxFHtNbkWiKAqqtR",
  "13HLEXgssipyPxNEBc0dhjDlY_oM3dFRB": "13R_OJc3uhfuXUXpoz8hLNRySSOFlo8qm",
  "1LU4rOulL19x-FZ3ENB5PcWrMGY_TEoNP": "1YzMcvU_UVPocGDd9O6qnbkfJio5EjmQD",
  "1cPnuKIA050pInbUEGhKOLW0tkzNKEjHI": "1PI08PpRtHxGFI4ygmeRbhybegaOyrZfQ",
  "1czNWs2-HbLZ3x7e-kLm_sxf0g9ghbYEq": "1Y96OT6sjGSe1a0m7rqQsESjPuaYWyncB",
  "1IV-vC6yf_qexIS-nJtDqmyGEWRKBHJ0i": "1423H5DZPYjlHfimdEE2VAepdqRLCh9gk",
  "1__Z8eB8Qqat8zfgJbr38PzO7OK88S2Uq": "14fxOFgqXDEBVJtF2VsKDgGbrEjZJBn1s",
  "1rVmIiVgF5vP3ScKGglmW_C6TauGRh_iX": "13G7inu-uDZwwBTvYrkpzLrqnVU173UCR",
  "1D5eHisQbll6bcJHYnHfz0YTefEfFUcxL": "1t3qq8plWVLOixuUzJw9Sxo8k7H4otni1",
  "1g6ygzGwJdgJDMgJSRyHecn4hLy2fXrK_": "18GXKQ8PPD-85wbn5-ERqQ3Y8L3JznJso",
  "1t-NV2SxrdJy48kRUFWte-RD4DL1nQlwO": "1nFKl3paaPfa0QzIaXqz1iaaGCTkhbYHK",
  "1RVAH1mLWOhBjDD_GJn8qaMdVyBxjGJ1U": "18nLKd7IepU7HsOp3pakBLT4DvOgEPDgx",
  "1l4jjkKkBtJfvrNGyISvvPcwCfzjs9Skt": "1AEVTQP_Y8roElKZixBgXxAyARx0HSi8x",
  "10yrG4wFuX4Vb3KSKS_XIAryf_bommFro": "1iiUgYOpI4JXj0E1UoGcUczUAW9dYNmt_",
  "1GM2prKTbC1alVfbF1-m317DruX6htUhM": "1tRuTlH-4ysHEX3fOelj5oqtgV4tOD7W8",
  "1TaIwogavtZUzAJs6MfNTUBDXnbdEKhid": "1g1du9wUwpXjAJ1P4t10abry4E0uyFTjg",
  "1CFcumZONASOyfCtHICkkqOPdJU3ome2n": "16LSx940KVGLnkm4-FRbxggTnX6v_vcwb",
  "1PBDzMofxIg5cKe3iBHvpalOn_1pCFIXR": "1435rnvqcA12nfX99U_mvke-uh8_1VGL2",
  "1WmtT0rKDh1l5CsYhVHBkqEumMr-egxyF": "12VDyYo_QtTnayzppbemS9H6mfdkj0dfp",
  "1ZEE2HMtqxAw8KUXlh21zVU7tDwF3zGk7": "1E8iwLxpFjSRat-pGvjAncr79qiiLQPUH",
  "1AZitRrI5IqZw2Yz9ueYcX9wNyfFL6Eyg": "1_gjlOxmb6an7ubfbYMSzd3J7xCpikP2n",
  "1IkKHQf7WMT_w-M4P1rSJjohfSjGa9zjD": "16Tmmm2jU6G66mz20-X_SRsQYM-A1Jeia",
  "19CJQiiGLqWdBN6xgQFWrc8vwR8GWkj5Y": "1tK_JdoFOF-UiKhC0MbYzLpFoTva39MLD",
  "1HhgImRFS6ymBscNMdPXy9pj-4PzyY7ZA": "1Opr3J_yOjhByJt06QnOPG2dz6UC6esnf",
  "1js0bhduWC3LUDVe_AM8a9B7GZceo3yP6": "1tQbWD-gD0EymDX_iLkFiaBMegiwzgzw9",
  "1pG8QfI8IojJx8dINk5PPGeWayYtn1XZk": "1XYXK_CzVOL0puBO8UKSInLyRcAFOswTd",
  "1cxD0v3zJeMbiy40WRLAhfIitiMXsJa5x": "1lnoubPIpngwoz28E4gzTn42omOAhMqRh",
  "193SNK8ctDsAnlsEtGupNg0TxSwlQuU9V": "1X3fbP3JDxbrGqC6H3nXW2kzCf7afSOWE",
  "1rBGxvZuy8vQFmoJAPjycxP5ulM2pD8Ak": "12DbYXLfRjDkd2716lPTgrjWx7RQmPEUn",
  "1AC396MEqdIXDYIlATol9A-om5EhgvwI-": "1RxE1Mdrl-N7-RwwlJoUzW6YyrTX-n6KO",
  "1dwfBYaCSuXnjE2c2SVB4-yGxoI6UySpL": "1gmTIVX6zdAUJ-Qf10kz6TrOJqJ1uYBQo",
  "1OJWsFgCSfMriUUSx9HfP8qT5jMblsfBF": "1xlJkHnNYa6O60-TcUqbuwrtaJDDcqO3J",
  "1yk1Zn6WgXBMxCg-d_gnGYTQdgTv22JEM": "1FPpgUDtZhDzk0mue4BCgOOMBjUFM_niU",
  "1GM9P-CB25kZ1-V-gepbsOe4pugKV-IcH": "1Ayy3FVWh-X2NtoRF1I1rOVirINETX_-S",
  "1HPPKb6q9TCSpbDUPAcpnBb6PUSHboacz": "1IPipTkKwH81SapRrNOcmPGVUJyheqBS5",
  "1OYi4ILw3yyUsT-g2dyVKKjAmJ1LMWWfi": "1mHnkLZYCZkQUFM_jQZi31kiAySY5LStv",
  "1-kt2yBc3XNEMteP-Eb6LF4qmQrmmx1v3": "1yiW_V2ykHOXe4HbgQkx630AbOFIhNfEQ",
};

export function migrateLegacyDriveUrl(url?: string): { url?: string; changed: boolean } {
  if (!url) return { url, changed: false };
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) return { url, changed: false };
  const oldId = match[1];
  const newId = LEGACY_DRIVE_ID_MAP[oldId];
  if (!newId) return { url, changed: false };
  return { url: url.replace(oldId, newId), changed: true };
}

export function migrateCoursesDriveUrls(modules: ModuleCoursBlock[]): { data: ModuleCoursBlock[]; changed: boolean } {
  let anyChanged = false;
  const fix = (u?: string): string | undefined => {
    const r = migrateLegacyDriveUrl(u);
    if (r.changed) anyChanged = true;
    return r.url;
  };
  const fixThumb = (thumb?: string, fallbackUrl?: string): string | undefined => {
    if (!thumb) return thumb;
    const match = thumb.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match && LEGACY_DRIVE_ID_MAP[match[1]]) {
      anyChanged = true;
      const targetUrl = fallbackUrl || `https://drive.google.com/file/d/${LEGACY_DRIVE_ID_MAP[match[1]]}/preview`;
      return getDriveImageUrls(targetUrl)[0];
    }
    return thumb;
  };
  const migrated = modules.map((mod) => ({
    ...mod,
    chapitres: (mod.chapitres || []).map((ch) => ({
      ...ch,
      cours: (ch.cours || []).map((s) => {
        const nextSupport = fix(s.support);
        return {
          ...s,
          support: nextSupport,
          thumbnail: fixThumb(s.thumbnail, nextSupport),
          supports: s.supports?.map((sp) => ({ ...sp, url: fix(sp.url) || sp.url })),
        };
      }),
      fiches: (ch.fiches || []).map((f) => {
        const nextUrl = fix(f.url) || f.url;
        return {
          ...f,
          url: nextUrl,
          thumbnail: fixThumb(f.thumbnail, nextUrl),
        };
      }),
      tds: (ch.tds || []).map((td) => ({
        ...td,
        enonce: fix(td.enonce),
        correction: fix(td.correction),
        corriges: td.corriges?.map((c) => ({ ...c, url: fix(c.url) || c.url })),
      })),
    })),
  }));
  return { data: migrated, changed: anyChanged };
}
