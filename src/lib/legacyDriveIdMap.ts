/**
 * Table de migration automatique des anciens IDs Google Drive (supprimes / HTTP 404)
 * vers les nouveaux IDs actifs du Drive "Site" (Pr. Hassan EDDAMS).
 * Utilisee par coursesStore.ts pour reparer automatiquement le cache localStorage
 * (prepasciences_courses_db_v8) sans perdre les modifications personnalisees.
 */
import { ModuleCoursBlock } from "@/types/courses";

export const LEGACY_DRIVE_ID_MAP: Record<string, string> = {
  "13E4XVUfG_9qhKkPUHj22U0SZXcs-YkV6": "1skMdQrO91YjipjWSZrxlMvIHE3iCEzAc", // Site/sup/Cours/Cours complet/électronique/electr.pdf
  "1iM7YxwyBKkIDLv1SBYmfJHc7QgSNHxjf": "1gTE1aj2ffdwHrro3-QIGcYLLnpmMlfUj", // Site/sup/Cours/Cours résumé/cours_résumé.pdf
  "1bua37-sdAoCzxTZlZeDTrIdZ9NMyc-c-": "1F5L27IFx8XZQENpMTLucRi8I_1d6JIwa", // Site/sup/Cours/Cours complet/Thermodynamique/thermodynamique.pdf
  "1zYe4Rhy3vnx8af57zkroLgGflWFCn0L4": "1qzQxaSV8mz9YWWeyopDV1mxhx2cRZNKR", // Site/sup/Cours/Cours complet/Mécanique/mecanique.pdf
  "1osVzESQuM2FeoF-gDTZova3nPuBdF0u3": "1UD0yH9UgARDl6kzplGdVwyUsD6vp5BRH", // Site/sup/Cours/Cours complet/Optique géomètrique/OptiqueGeoem.pdf
  "1cCXZC130ZRRkysF5U0bLjBEcwHImVRRp": "1TyWHCN095dR6VKonMrGh3UFsE6smHpeG", // Site/sup/Cours/Cours complet/Électromagnétisme/electromagnetisme.pdf
  "1D2ZHT8AA9MuKc3C7w_W45dSDa9yuZogb": "1APic59fSLXzCECOcl1_78UcgLckttq_a", // Site/sup/Tds/électronique/Circuits électrique dans l'ARQS/elect1.pdf
  "1Cxm5r_BtXbB3WzDmFhSMk6oz-qsGH0ck": "1bZ3lIJ5adOs27wXseV4dhLgRxXiRewSF", // Site/sup/Tds/électronique/Circuits électrique dans l'ARQS/corr_elec1.pdf
  "1btgmDBTLrQeZzrt2UVDzQQMUQ2WEqGj0": "1L60xbS9IHvGM3xaTLAfRKLX5hgDoumnT", // Site/sup/Tds/électronique/Ponts diviseurs et théorèmes généraux en électrocinétique/elect2.pdf
  "1TSW-I3j7H1oZj5q8nslc4IHS00CH5B7B": "1aewISrv9VU_FtAQxryTOHDfy-OL3Wd1R", // Site/sup/Tds/électronique/Ponts diviseurs et théorèmes généraux en électrocinétique/corr_elec2.pdf
  "1b5cbAk5lO_6oQx85BH0qH98SS0JRmW1K": "1k0_AaN9ORMy0q1SMgcaEeSh8wka3AuN4", // Site/sup/Tds/électronique/Régime transitoire (RC, RL, RLC)/elect3.pdf
  "14Un7bcRT9R00TxaLqotS2mUGkT1dXEvf": "1wwzIsWenV1ExuOf2TjNf14lKII7Nkl08", // Site/sup/Tds/électronique/Régime transitoire (RC, RL, RLC)/corr_elec3.pdf
  "1Ruh1qrMyc35fdR4mAwZfXhlXaKwNteYd": "1ribPdZne7hJAO5QE47X6lBBDtS0EC6V3", // Site/sup/Tds/électronique/Circuits linéaires en régime sinusoïdal forcé/elect4.pdf
  "1stqe72c06KKZKZNK7CoGpo50tVj5gG7L": "1uHpuHT1OqhL-LrZmO4vhmJ3pWxgR-8MX", // Site/sup/Tds/électronique/Circuits linéaires en régime sinusoïdal forcé/corr_elec4.pdf
  "1z94tn8tbyvDwbyNaPrBt8fY4JQ8H8R1T": "1f1pAE9BbkgK5o1biiaYxoW05yH0uTCY_", // Site/sup/Tds/électronique/Filtrage linéaire/elect5.pdf
  "1UMigQjwpc9d-imuK-1h-Cubtvu1wx1Ii": "1qDwd04EgPxdL8MswSLk3179LYunWYRm3", // Site/sup/Tds/électronique/Filtrage linéaire/corr_elec5.pdf
  "19M85Se07HPHA2KAfEmR4ntfMGJDrOFsr": "17TanZ1JPGDUpnqE5pdZffN_3aDp0Qf0n", // Site/sup/Tds/électronique/Amplificateur opérationnel/elect6.pdf
  "1DpNpKTzYHaVEL_4xR4PrHje86knmSoDY": "1uv1eOUEiYM5vAMHLbH-inWwjE5SiC03q", // Site/sup/Tds/électronique/Amplificateur opérationnel/corr_elec6.pdf
  "1Wwb0NvfHGoxcE0BPfHISgiUIx262nKwm": "1CPNQdkXH_eBSClBndUYbvBfdUWYMrdGZ", // Site/sup/Tds/Thermodynamique/Système thermodynamique à l'équilibre/Td1_therm.pdf
  "1JXlkZoYWiHEvtJ7BkhiTRl3bmgQX99Hb": "11qVWfFoO0c39O8Q-QqIxXpo6afDGzNof", // Site/sup/Tds/Thermodynamique/Système thermodynamique à l'équilibre/td1_therm-corr.pdf
  "1yM2mXAWW2UJy3SZeJpcKYvGlbHV6SJTQ": "1Oonvb23fnT-JMYnpbembsozdkpykhPoQ", // Site/sup/Tds/Thermodynamique/Statique des fluides/Td2_therm.pdf
  "1MCdBZp_6BjxiBH6kOKwdXcO1VIKziZrm": "1e-sYzG5_cn288ncY6TBc2OqZGG3_l8WQ", // Site/sup/Tds/Thermodynamique/Statique des fluides/td2_thermCorr.pdf
  "1WIPmbnh7VjcNL6loYL3iV74Fz7Rrt2zB": "1Rf0JRuZ-LuCFojzmJ0ZUtDBL_gpeA-M9", // Site/sup/Tds/Thermodynamique/premier principe de la thermodynamique/Tdthermo.pdf
  "1Tb73ITXLgGEXhRmjPY26Z451I6vrWOAr": "1O9BQNNduYafZo1zQFwlS8HLJTmW1aIiE", // Site/sup/Tds/Thermodynamique/premier principe de la thermodynamique/correctionTD.pdf
  "1Cf6iOMrsFTuchuW7kXpcKsSgrj6NXtEV": "1FTafqh5jAcUU0JRcIzKxmUQCfil3pNN5", // Site/sup/Tds/Thermodynamique/second principe de la thermodynamique/Tdthermo.pdf
  "1AzRFM3w8tZF7VwX7sk62XtufNQvlrWu-": "1M8v1Vij-cjnfqFleceNM6I8nnWDWx3Nr", // Site/sup/Tds/Thermodynamique/second principe de la thermodynamique/correctionTD.pdf
  "1z2vU1CzVpmT9VMda4sJFJv3WB18GA60O": "1MRGtQTfunje34i2l6bZP8VPgal53Yqvo", // Site/sup/Tds/Thermodynamique/Machines thermiques/MachineThermique.pdf
  "1N8z0V68GxIhrQlpTGd0oII_mx_EwvRC_": "1iN8TqZGKb0u6dgVZxOE12b8KvO_KHXY_", // Site/sup/Tds/Thermodynamique/Machines thermiques/correc_MachineTD.pdf
  "19EwT7Iwvjq4fn5h0ReXWJLcQmB_PsywF": "1ZlhkxfAoWvFkp08SCyHB0bPIZjZHhNga", // Site/sup/Tds/Thermodynamique/changement de phase d'un corps pur/TransistionPhase.pdf
  "1G5sqqfWXjsWPSTmr-uNfDxdFdaQV3ajQ": "1mtp2jufo93E_jJDzT7pedjXupBpW15s7", // Site/sup/Tds/Thermodynamique/changement de phase d'un corps pur/correctionTd5_thermo.pdf
  "1z6j35LrvGJSFjyhzFwvD-cGExgUKtSX7": "199gUV1jCB_BcsxbZB3QS3a7sYmNOI443", // Site/sup/Tds/Mécanique/Cinématique du point matériel/mec1.pdf
  "1awu2xV3NtP9V7kAVsxNrZmBwpQ1D0P7O": "1NLz81qTBf9Wn78noC8G8Tk3aL7o6K5Zd", // Site/sup/Tds/Mécanique/Dynamique du point matériel/mec2.pdf
  "16V7hrpr3n7yRmvzc8wI9lD7UKF9hh1Ft": "1t4piJaRKps_00_PHJvaY3aIyGnXF_aTK", // Site/sup/Tds/Mécanique/Aspect énergétique de la dynamique du point matériel/mec3.pdf
  "1yxB_dYYZJu9RnCfVRWALIbAvG4JRFB3C": "1X7Id2hQRTvnx4orjuRTGvOe9kKcjhkDD", // Site/sup/Tds/Mécanique/Théorème du moment cinétique/mec4.pdf
  "1yOL0NVR3J_317ROACaQlqK3YR3ZY3PWj": "1R_54UdKy6-VQsPwABRIhaq5o31AsYdEk", // Site/sup/Tds/Mécanique/Forces centrales/mec5.pdf
  "1c7q1bi5OMAIay-f1_c_xqg4JCFNUw-mH": "1dNjO6BN6iedHWltyPp4xckyJel9E8Cg2", // Site/sup/Tds/Mécanique/Changement de référentiel/TDRefNonGal.pdf
  "1iAGffnI1qbdxwGyTAi1JYuGFaKDLBsH4": "1HP52B_t4tgRQV9kNdZMm4vI28FshYuNx", // Site/sup/Tds/Mécanique/Changement de référentiel/correctionTD.pdf
  "11Ax0w7Eh5ZtHNl2DCKJEqnZUXve4qR9g": "1cdNuKT21Jj1m5Fm_IRiESGWOQ73Ql__J", // Site/sup/Tds/Optique géomètrique/Les lois de l'optique géométrique/optG.pdf
  "1XNI_L3JI3GIAXbG82uFpfmM86LIoJS-c": "19LG39GKxfvYNhTEAKnGjMO2KvrxHMWXo", // Site/sup/Tds/Optique géomètrique/Formation des images et instruments d'optique/optG.pdf
  "1TyN8Nyfi_5V3haPG95gIJ39TGKO4AqsV": "1ou2dKv8FhSMulgkBk7tV9ddv4U_eUb8i", // Site/sup/Tds/Électromagnétisme/Électrostatique/Electrostatique.pdf
  "1Sf0OyjR2yPrn6MVmEOEJnR23tsT3u66c": "19gtiBjCkT3tHHl8-ZAiccYcY5jubrder", // Site/sup/Tds/Électromagnétisme/Électrostatique/correc_Electrostatique.pdf
  "1MPhYLRuchVRW7DpdK6RR9NoPAZvrm4gi": "1XXVKUNVStEg7rn3_pBQ4SV46j3KVBYKA", // Site/sup/Tds/Électromagnétisme/Magnétostatique/magnétostatique_Td.pdf
  "1E8g6asTIpylOuz6QhgxUDRp_kB5js0L4": "1RYWzwH1_ShRF84M6cSG2BlD5veAAQiyU", // Site/sup/Tds/Électromagnétisme/Magnétostatique/correc_magnétostatique.pdf
  "1WfX9-CoNGUvIQ1BCAH-YRBjwrSqvxTyN": "1zMpbIPVGdkvPy-dpeOCfsxXYPIk9zBFk", // Site/spé/electronique/electr.pdf
  "1Cps5Q9bXojoRF-Px2rLMQtqunXz9pd7H": "1qscYC4cRyJmWqcbns-O6zYRSm_YUcxTh", // Site/spé/électromagnétisme/electromagnetisme.pdf
  "14GnKieXWwiJ9BQowxkx1s36RQtCIGCNt": "1zxwPgysTg41Xdi2BB1HDZ4Ja5vBCWM-h", // Site/spé/Optique ondulatoire/Optique_ondulatoire.pdf
  "1i-njaWdT6HN9uRRMXsfSHgz0vu21n_Pa": "1BUbvS8PVntiWm36CSkCZrOezKncdtZY3", // Site/spé/Thermodynamique/thermodynamique2.pdf
  "1R5MSxKUKLu7DihUyi85FbYeOUjgAsOmY": "1mb_34Nf__tMzYDX7JGuwluSA1RuhV5zS", // Site/spé/Physique des ondes/Physique des ondes.pdf
  "16vt_GRsFEgrQzpRnOZIeyuD5uBdHuU2G": "1j4vcSVhiScS9Y9vqP99Rydmf4y94Ager", // Site/spé/Physique quantique/Physique quantique.pdf
  "1NPZxjL3QCNWkQtUfyeoOVhfB7nXqk4Sx": "1lSHvIGbh-hmoWddMAlCrfM0di_4pVKRp", // Site/Livres/Tout en un/Physique - PSI - Tout en un - J'int_gre (Proetudes.blogspot.com).pdf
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
  const migrated = modules.map((mod) => ({
    ...mod,
    chapitres: (mod.chapitres || []).map((ch) => ({
      ...ch,
      cours: (ch.cours || []).map((s) => ({
        ...s,
        support: fix(s.support),
        supports: s.supports?.map((sp) => ({ ...sp, url: fix(sp.url) || sp.url })),
      })),
      fiches: (ch.fiches || []).map((f) => ({
        ...f,
        url: fix(f.url) || f.url,
      })),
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
