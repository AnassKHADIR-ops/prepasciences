/**
 * Banque de 144 exercices d'entraînement séparés (Énoncé + Corrigé PDF Google Drive)
 * Issus des recueils de référence CPGE (CCINP PSI, Mines-Ponts, Sup à Spé · 24 Jours)
 * Rattachés aux modules/chapitres du programme et indexés par thèmes & sous-thèmes
 * pour la recommandation intelligente depuis les sujets de concours.
 */

export interface ExerciceSepareItem {
  id: string;
  titre: string;
  recueil: string;
  referenceSource: string;
  exerciceSource: string;
  niveau: string;
  moduleId: string;
  moduleTitre: string;
  chapitreId: string;
  chapitreTitre: string;
  themes: string[];
  themePrincipal: string;
  sousThemes: string[];
  enonceUrl: string;
  corrigeUrl: string;
  pagesEnonce: number;
  pagesCorrige: number;
  note?: string;
}

export const EXERCICES_SEPARES_DATA: ExerciceSepareItem[] = [
  {
    "id": "ccinp-3.2",
    "titre": "Pressions dans un tube de Venturi",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "3.2",
    "niveau": "Spé",
    "moduleId": "fluides-spe",
    "moduleTitre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "chapitreId": "fluides-spe-ch1",
    "chapitreTitre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
    "themes": [
      "fluides"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "dynamique_fluides_navier_stokes",
      "viscosite_ecoulements_reynolds"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1rQ6tE7EmHK4hqI2MRpb4y2D7ILyVZqsn/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1kYieeGFg8dqI5fMg1_DalgFIcIMt6fus/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-10.1",
    "titre": "Détente des gaz dans une tuyère de fusée",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "10.1",
    "niveau": "Spé",
    "moduleId": "fluides-spe",
    "moduleTitre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "chapitreId": "fluides-spe-ch1",
    "chapitreTitre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
    "themes": [
      "fluides"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "dynamique_fluides_navier_stokes",
      "viscosite_ecoulements_reynolds"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1sdgfisTA1Kl3-dUUWdRGOwKXIclpbU9e/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1MVOabfSTF5_y5XjGflTNXEBb0tjBgAyO/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-14.2",
    "titre": "Mesurer la vitesse de l’air avec une sonde de Pitot",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "14.2",
    "niveau": "Spé",
    "moduleId": "fluides-spe",
    "moduleTitre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "chapitreId": "fluides-spe-ch1",
    "chapitreTitre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
    "themes": [
      "fluides"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "dynamique_fluides_navier_stokes",
      "viscosite_ecoulements_reynolds"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1VQec0NdsWguKuWMWt3DlRnfrJbta6GjB/preview",
    "corrigeUrl": "https://drive.google.com/file/d/18HQ2G8V_Ey3BRPCQ1dtqTUcRMioik5bo/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-17.2",
    "titre": "Débit sanguin dans une veine cylindrique",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "17.2",
    "niveau": "Spé",
    "moduleId": "fluides-spe",
    "moduleTitre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "chapitreId": "fluides-spe-ch1",
    "chapitreTitre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
    "themes": [
      "fluides"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "dynamique_fluides_navier_stokes",
      "viscosite_ecoulements_reynolds"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1bZVK5hSbWNjn1MjLPWQRCsSJB3v8WxID/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1jMpNanvl_vrTrAK9k5JNxkyQG7pBvgKD/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-20.2",
    "titre": "Temps de vidange d’un tonneau",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "20.2",
    "niveau": "Spé",
    "moduleId": "fluides-spe",
    "moduleTitre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "chapitreId": "fluides-spe-ch1",
    "chapitreTitre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
    "themes": [
      "fluides"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "dynamique_fluides_navier_stokes",
      "viscosite_ecoulements_reynolds"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Cq0Dn4pYOENeRJnK737gG6zDN3HpF8tR/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1-0GfIa8CQMRjy4AqwnGXPrHWM2FmCyir/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-21.2",
    "titre": "Force exercée par l’eau sur un tuyau coudé",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "21.2",
    "niveau": "Spé",
    "moduleId": "fluides-spe",
    "moduleTitre": "Mécanique des Fluides Spé & Dynamique (Navier-Stokes)",
    "chapitreId": "fluides-spe-ch1",
    "chapitreTitre": "Dynamique des Fluides Incompressibles & Navier-Stokes",
    "themes": [
      "fluides"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "dynamique_fluides_navier_stokes",
      "viscosite_ecoulements_reynolds"
    ],
    "enonceUrl": "https://drive.google.com/file/d/15hbT6BE7fx2ZlIIZ8BgKHI4p7cmJYtD4/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1JJbcm5ibxgW_AtDECVu39Cw4i-E-v9DV/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-5.1",
    "titre": "Interférences au Michelson : contraste et largeur spectrale",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "5.1",
    "niveau": "Spé",
    "moduleId": "optique-spe",
    "moduleTitre": "Optique Ondulatoire (Spé MP / PSI / TSI)",
    "chapitreId": "optique-spe-ch1",
    "chapitreTitre": "Interférences Lumineuses & Interféromètre de Michelson",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "interferences_michelson",
      "diffraction_reseaux_laser"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Klda8C98Y5YRgChgI1O7Bnu12F_s-dU6/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1yBjwxqv2NCKk5Ki87KYI9ZPIXXhLE8tr/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "mines-15.2",
    "titre": "Franges du Michelson en lame d’air selon l’étendue de la source",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "15.2",
    "niveau": "Spé",
    "moduleId": "optique-spe",
    "moduleTitre": "Optique Ondulatoire (Spé MP / PSI / TSI)",
    "chapitreId": "optique-spe-ch1",
    "chapitreTitre": "Interférences Lumineuses & Interféromètre de Michelson",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "interferences_michelson",
      "diffraction_reseaux_laser"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1-qWkuR6ZABPJSco8f1n7G24lvl1J8nid/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1y2zNUDUkGWEGuzadjjYN7R2oWV7ZIM8L/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-16.1",
    "titre": "Interférences d’un réseau de fentes éclairé par une source ponctuelle",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "16.1",
    "niveau": "Spé",
    "moduleId": "optique-spe",
    "moduleTitre": "Optique Ondulatoire (Spé MP / PSI / TSI)",
    "chapitreId": "optique-spe-ch1",
    "chapitreTitre": "Interférences Lumineuses & Interféromètre de Michelson",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "interferences_michelson",
      "diffraction_reseaux_laser"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1im1lEtcNZJFqyI8byFM-kSmVIKfJGZh4/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1A4ZtdIUp8jS9iiV88ka0VpOaMNbOZhCo/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "mines-20.1",
    "titre": "Interférométrie à deux radiotélescopes et résolution d’une étoile double",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "20.1",
    "niveau": "Spé",
    "moduleId": "optique-spe",
    "moduleTitre": "Optique Ondulatoire (Spé MP / PSI / TSI)",
    "chapitreId": "optique-spe-ch1",
    "chapitreTitre": "Interférences Lumineuses & Interféromètre de Michelson",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "interferences_michelson",
      "diffraction_reseaux_laser"
    ],
    "enonceUrl": "https://drive.google.com/file/d/10RIeGjA7NCXCl7vYDg19Gq4HmOqnQOCD/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1lrDhSB4dYpJbunKWtXzh_7AXmW4ICAun/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-4.1",
    "titre": "État fondamental de l’oscillateur harmonique quantique",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "4.1",
    "niveau": "Spé",
    "moduleId": "quantique-spe",
    "moduleTitre": "Physique Quantique (Spé MP / PC)",
    "chapitreId": "quantique-spe-ch1",
    "chapitreTitre": "Dualité Onde-Corpuscule & Équation de Schrödinger",
    "themes": [
      "quantique",
      "mecanique",
      "electronique"
    ],
    "themePrincipal": "quantique",
    "sousThemes": [
      "quantique_schrodinger_puits",
      "physique_atomique_nucleaire_laser",
      "oscillateurs_mecaniques",
      "analyse_spectrale_fourier"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1u6H8DNKDVhhwpJWXmG_XjLbSyxnpFQ4H/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1RPUjV8VGeL9VaXMRK-icuF1PtAY-0inh/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "mines-12.2",
    "titre": "Atome d’hydrogène : rayonnement classique et modèle de Bohr",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "12.2",
    "niveau": "Spé",
    "moduleId": "quantique-spe",
    "moduleTitre": "Physique Quantique (Spé MP / PC)",
    "chapitreId": "quantique-spe-ch1",
    "chapitreTitre": "Dualité Onde-Corpuscule & Équation de Schrödinger",
    "themes": [
      "quantique"
    ],
    "themePrincipal": "quantique",
    "sousThemes": [
      "quantique_schrodinger_puits",
      "physique_atomique_nucleaire_laser"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1cQVjEZmoL5DkE08eh6EQdGaHbIKAt426/preview",
    "corrigeUrl": "https://drive.google.com/file/d/17Y_wiQkokTvBZfXxBbYyRUOjbj-Zdrsl/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-14.1",
    "titre": "États liés dans un puits de potentiel semi-infini",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "14.1",
    "niveau": "Spé",
    "moduleId": "quantique-spe",
    "moduleTitre": "Physique Quantique (Spé MP / PC)",
    "chapitreId": "quantique-spe-ch1",
    "chapitreTitre": "Dualité Onde-Corpuscule & Équation de Schrödinger",
    "themes": [
      "quantique",
      "mecanique"
    ],
    "themePrincipal": "quantique",
    "sousThemes": [
      "quantique_schrodinger_puits",
      "physique_atomique_nucleaire_laser",
      "energetique_mecanique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1CGDhfQlfH9KRxYPKSwgCylFdOjVmbGhV/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1D37cXSQNq3qnsxVWn5ljZyJsekAk7yvi/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-21.1",
    "titre": "Propagation d’une onde sur une corde tendue",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "21.1",
    "niveau": "Spé",
    "moduleId": "ondes-spe",
    "moduleTitre": "Physique des Ondes (Spé MP / PSI / TSI)",
    "chapitreId": "ondes-spe-ch1",
    "chapitreTitre": "Propagation des Ondes Mécaniques & Sonores",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "ondes_mecaniques_acoustique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1wxfCZFnzCZluzQ3oOj4TI6TwkBnw0Qyn/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1hY2jE-UIMI_yg13BbBG03LJ7wy_oz4UK/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-22.1",
    "titre": "Équation de propagation des ondes acoustiques",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "22.1",
    "niveau": "Spé",
    "moduleId": "ondes-spe",
    "moduleTitre": "Physique des Ondes (Spé MP / PSI / TSI)",
    "chapitreId": "ondes-spe-ch1",
    "chapitreTitre": "Propagation des Ondes Mécaniques & Sonores",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "ondes_mecaniques_acoustique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1esVyeXb3aUb_qbzzU0bIUhtC_GlOBixu/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1uPYImPYKlih8j2hAFtpiATnkEEI07sVA/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "ccinp-23.2",
    "titre": "Propagation sur une caténaire et vitesse limite du TGV",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "23.2",
    "niveau": "Spé",
    "moduleId": "ondes-spe",
    "moduleTitre": "Physique des Ondes (Spé MP / PSI / TSI)",
    "chapitreId": "ondes-spe-ch1",
    "chapitreTitre": "Propagation des Ondes Mécaniques & Sonores",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "ondes_mecaniques_acoustique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TpgzRBrfqexhtAHWBIIfnBf_PZY6j5Qu/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1ba4yRkfb7kUcsvDwOuqjKj1htc2c4Sly/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-16.1",
    "titre": "Corde de Melde et mesure du rayon d’une sphère immergée",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "16.1",
    "niveau": "Spé",
    "moduleId": "ondes-spe",
    "moduleTitre": "Physique des Ondes (Spé MP / PSI / TSI)",
    "chapitreId": "ondes-spe-ch1",
    "chapitreTitre": "Propagation des Ondes Mécaniques & Sonores",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "ondes_mecaniques_acoustique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1xFvdGwPc8fNPMre_A1wcio2C6qccj_pQ/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Qtrm_uEKzNleX0heetKipA6iQ8c_VlNh/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-1.1",
    "titre": "Échauffement et fusion d’un fil fusible",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "1.1",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1F63xgZPAaseA55qfX4kES2Pj_i1bvnta/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1049hljXllMzqL3AIQ7Y9ZdW2NgodK4to/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-4.2",
    "titre": "Pertes thermiques et regroupement des manchots",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "4.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1U5JzKM1wPwwsU1OPb-GD6XhcEA5tqPsr/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1sqVg0anvh3oIgyKC45xTgGf2KkMLc_49/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "ccinp-9.2",
    "titre": "Diffusion de la chaleur le long d’une barre",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "9.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1M1F57h5JQI7v-5CUcMX3IucdeG5mL3h3/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1F2brqZqae1QEqD6MVeq56DsvHYJLHoh6/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-16.2",
    "titre": "Refroidissement de gouttes de plomb en chute",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "16.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1oqv2xd-BFDuEz4hJD1MIpgEPK0dEJs6t/preview",
    "corrigeUrl": "https://drive.google.com/file/d/10pxEUOjnVeVUhU9G8vTIJAxuLkHQZ54E/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 11,
    "note": "Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé."
  },
  {
    "id": "ccinp-22.2",
    "titre": "Isolation thermique d’une tasse à double paroi",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "22.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/14rhKv0ysha4v6mZIp7UzLeBpr_xi7O48/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1ITKnL1SstvbHQgyyX8O6L8-_SZvuEBbz/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-2.1",
    "titre": "Profil thermique d’une plaquette chauffée et pertes par rayonnement",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "2.1",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Id962SGiSbKkIwfAu21rHsDyymk9sQFx/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1KkH7IIT257JGpyAMOE2r5WS3A9950Uot/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-13.2",
    "titre": "Conduction thermique dans une planète à noyau radioactif",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "13.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1ss33vOWVW8yeykR-hpf5DeQg0q-hUMgP/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Asjwi76xESlBdeNB6q9zWNL59CGfR0kf/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "mines-16.2",
    "titre": "Effet Leidenfrost : conduction et évaporation d’une goutte en caléfaction",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "16.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1l8DOD2I47WemTBtKs-eFZwwTNaiuu1Lm/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1mVvb2Du14oT0vvfs_sFkwEGXDRvx6jXc/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-19.2",
    "titre": "Échauffement par effet Joule d’un câble raccourci",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "19.2",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1me4MDOktT-3Goy_Q5nfty4VmtoLfn1wW/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1eBzmXgX42B3qnChQS5xR_fV7EKwrAw_b/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "mines-24.1",
    "titre": "Refroidissement transitoire d’une barre de cuivre ou de bois",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "24.1",
    "niveau": "Spé",
    "moduleId": "thermo-spe",
    "moduleTitre": "Thermodynamique Spé & Transferts Thermiques",
    "chapitreId": "thermo-spe-ch1",
    "chapitreTitre": "Diffusion Thermique & Conduction de la Chaleur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "conduction_diffusion_thermique",
      "rayonnement_thermique_convection"
    ],
    "enonceUrl": "https://drive.google.com/file/d/172qpSP9_c91G1H4dGzzfiZy3cf1NyrKI/preview",
    "corrigeUrl": "https://drive.google.com/file/d/14yp-UEuM7pPSvScJex8ftO-Ew0zygkeR/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 12,
    "note": ""
  },
  {
    "id": "mines-3.1",
    "titre": "Conduction dans l’argent et vitesse de dérive des électrons",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "3.1",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch1",
    "chapitreTitre": "Opérateurs Vectoriels, Loi d'Ohm & Conservation de la Charge",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "conduction_ohm_drude",
      "equations_maxwell_poynting"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1HivtyE96VBcHScxJyr8905peCr9SkpWF/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1T0dSkiBq1TawAVKZerG-uSu17VVdwrCs/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "mines-2.2",
    "titre": "Effet Meissner : pénétration du champ dans un supraconducteur",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "2.2",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux",
      "conduction_ohm_drude"
    ],
    "enonceUrl": "https://drive.google.com/file/d/14tyxPSqo1pvOafrAUsSXJo-wKe0n7Nsj/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1FDoLRqyEHLy_1JN_xFtQoO-OXhykQk8W/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-3.2",
    "titre": "Induction et rotation d’un cylindre chargé dans une bobine",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "3.2",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1T907lr5d3SBVxyfNpumwEHV2bIQLRWyw/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1HQNrc3cbm0xI2Qmmxa4VE7OkHgO7J7Zr/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "mines-6.2",
    "titre": "Induction et courants de Foucault dans un cylindre conducteur",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "6.2",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux",
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TbAE7b9pTXK4ybdLDew1gFBXXvn2SjZ-/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1xKuWItVwuuqJJe6f3sy586yMlFTAIce_/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-9.2",
    "titre": "Oscillations d’un cadre conducteur amorties par induction",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "9.2",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1cdk9ximoEzCR-aU2GCJbAx_Z4vpUT_3n/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1qA-AZFzujII-1EM9KiDc9IsrRZYzSPOm/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-10.1",
    "titre": "Lévitation d’une bobine par induction mutuelle",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "10.1",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1vULQ-NorNRPEy4zOigSZbYp-uCDvcoTZ/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1ofVS89dTP3fqbdH3ShGHDI2YkFSDXqZu/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-17.2",
    "titre": "Onde électromagnétique transverse magnétique dans un guide cylindrique",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "17.2",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1hV4KKdiPaMRFtDbTFL4N_HPDbtqTA0r5/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1yHfOQfPL72XcK7SLMgqQmwAQi95RnK3y/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-18.1",
    "titre": "Champ rayonné par une antenne dipolaire au-dessus du sol",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "18.1",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1d_nCGGw-3VtFoXIifpmaWzl18GsfPP-H/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Slyw1OqI4DSzLkDdCTWQ6PZsCRBEJVD7/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "mines-20.2",
    "titre": "Réponse d’une antenne à deux sphères à une onde polarisée circulairement",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "20.2",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1ublxlKlIxlDKA6f4MmaxknX5otgmZnSs/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1dUf3T7oYFE7-w3L9dy-7L9U39AfvE0LA/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-21.1",
    "titre": "Moteur asynchrone : spire dans un champ magnétique tournant",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "21.1",
    "niveau": "Spé",
    "moduleId": "em-spe",
    "moduleTitre": "Électromagnétisme & Équations de Maxwell",
    "chapitreId": "em-spe-ch2",
    "chapitreTitre": "Équations de Maxwell & Énergie Électromagnétique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "equations_maxwell_poynting",
      "ondes_electromagnetiques_milieux",
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1rXndbrbj9l3mFKYdqpznKdnf_wRjdcgJ/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1138XpcqW8UswpaCmiA8o3mZw31Go-eT8/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-24.2",
    "titre": "Extraire deux fréquences à partir de battements",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "24.2",
    "niveau": "Spé",
    "moduleId": "elec-spe",
    "moduleTitre": "Électronique Spé & Traitement Numérique",
    "chapitreId": "elec-spe-ch1",
    "chapitreTitre": "Analyse Spectrale & Filtrage Linéaire Harmonique",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "analyse_spectrale_fourier",
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1hWTa-MouQ8gV5iz8O3JpznpDOMIEp3nh/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1mi979NDHe9OELYbnqOUNJLkKYx788FlR/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "mines-6.1",
    "titre": "Filtrage d’un signal en créneaux par un circuit RC",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "6.1",
    "niveau": "Spé",
    "moduleId": "elec-spe",
    "moduleTitre": "Électronique Spé & Traitement Numérique",
    "chapitreId": "elec-spe-ch1",
    "chapitreTitre": "Analyse Spectrale & Filtrage Linéaire Harmonique",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "analyse_spectrale_fourier",
      "filtrage_lineaire_bode",
      "regimes_transitoires_rc_rl_rlc"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1r1YW3foEInNjNRpZaGq4O7qu0q1Dpu_-/preview",
    "corrigeUrl": "https://drive.google.com/file/d/19VvzBxU6W1xpQKhRA65k7DmZxZA_SEXN/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-19.2",
    "titre": "Reconstituer un signal à partir de ses harmoniques",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "19.2",
    "niveau": "Spé",
    "moduleId": "elec-spe",
    "moduleTitre": "Électronique Spé & Traitement Numérique",
    "chapitreId": "elec-spe-ch1",
    "chapitreTitre": "Analyse Spectrale & Filtrage Linéaire Harmonique",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "analyse_spectrale_fourier",
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1zeikJfv2frTeuc8YAPMGRAc5ddN36-G2/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1hL477Q2gMlCI4yNSvZXW7jdbigORJQdS/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-1.2",
    "titre": "Dimensionner le ressort de lancement d’un flipper",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "1.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch3",
    "chapitreTitre": "Aspect énergétique de la dynamique du point matériel",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "energetique_mecanique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/10h79Hx8r9jM-p6PzXJT-mgd0pRbuE4ns/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1_K4yr8GDi9jr5rfTElKQ3a2v-_COa1wQ/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-18.2",
    "titre": "Vitesse d’une voiture en roue libre dans une descente",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "18.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch3",
    "chapitreTitre": "Aspect énergétique de la dynamique du point matériel",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "energetique_mecanique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1aF7jSCDd_LvKFwXMnVKUfemQVwT_naHY/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1d955-NI2wD5AR52DkhXlh-WfcFpeTeB1/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-11.1",
    "titre": "Chute d’une boule attachée à une corde massive",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "11.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch3",
    "chapitreTitre": "Aspect énergétique de la dynamique du point matériel",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "energetique_mecanique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1o4o7Y-6EA2hhQurugrdmTvcqqMhKyWEf/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1xRLKVPRg71yBt1PYROx3dpL4T-xyzUa3/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-14.2",
    "titre": "Trajectoire et énergie d’un pendule arrêté par un clou",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "14.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch3",
    "chapitreTitre": "Aspect énergétique de la dynamique du point matériel",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "energetique_mecanique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/16JG8TAoJrXGfQoqmqH1lLsuMnQ0DMBnN/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1PBROvH5OqIlQ5JZzwAmmVdbY7Sy7d6Lu/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "sup-19.1",
    "titre": "Bille lancée par un ressort sur une piste",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "19.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch3",
    "chapitreTitre": "Aspect énergétique de la dynamique du point matériel",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "energetique_mecanique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1PHmtPHcUWGjdG4idtNCtllibN3roUfFb/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1K1QMDLxr2yURQcY52hCnnOpFtHDp5cdk/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-19.1",
    "titre": "Effet de la force de Coriolis sur un motocycliste",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "19.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch7",
    "chapitreTitre": "Changement de référentiel & Forces d'inertie",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "referentiels_non_galileens_coriolis"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1K-hIFX1iVJV47InrJoRsaiMe6judnJKH/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1E9LUFSixO5ItuMmhAoh-PhKCPtBpD8Za/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-21.2",
    "titre": "Effets de marée et stabilité de la surface d’un satellite synchrone",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "21.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch7",
    "chapitreTitre": "Changement de référentiel & Forces d'inertie",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "referentiels_non_galileens_coriolis"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1IFg08Ygg9JPR5UTzU6u3jvQkoANsdRYk/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1QnhFcQilA5JPVGBVbkGjVn7HFtP4g2VV/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-10.2",
    "titre": "Déviation d’un point matériel par un tapis roulant",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "10.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch2",
    "chapitreTitre": "Dynamique du point matériel & Lois de Newton",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "dynamique_point_newton"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1wlP8cwzUyohlfsgAShPHdKOaNuHZ82mS/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1hUihLJnY2faKPD9BtxsOm3sMgRxB9-FJ/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-4.1",
    "titre": "Mesurer le frottement sur un plan incliné par détection laser",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "4.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch2",
    "chapitreTitre": "Dynamique du point matériel & Lois de Newton",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "dynamique_point_newton"
    ],
    "enonceUrl": "https://drive.google.com/file/d/15rgh2t_ti2tQwyauxDg-4w-nKpk9xmHf/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1clLO8xYTacS1Br00DIegBvvMDOD8DKQ5/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-5.1",
    "titre": "Vitesse maximale d’un buggy avant le décollage",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "5.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch2",
    "chapitreTitre": "Dynamique du point matériel & Lois de Newton",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "dynamique_point_newton"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1_Vy4uN-wOIR9omTHrnkRLtxTAJ5whuzF/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1_K-V81C66q3jDuB5GD77LD0dMncMGtbY/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-10.2",
    "titre": "Glissement sur une piste circulaire et perte de contact",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "10.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch2",
    "chapitreTitre": "Dynamique du point matériel & Lois de Newton",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "dynamique_point_newton"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1OfZHvkKUJxa7_KDD_C4qDDf1gfwurmwo/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1sjx_dNCi6nKwbPk-3rPG4OH5l6gjiLJm/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-23.2",
    "titre": "Accélération et frottement de deux masses reliées par une poulie",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "23.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch2",
    "chapitreTitre": "Dynamique du point matériel & Lois de Newton",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "dynamique_point_newton"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Nl6yov5FHV4tJvEAaZON1EDo75kbSGdF/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1AElHiiG7LVrHl56mMOZYnBvnYczBGLFr/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-4.1",
    "titre": "Mouvement dans un champ de forces centrales",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "4.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1EU-CreK_Bkz_hvqKWWxs9cHgQqQH_uFy/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1NRkFYRHCNJeCokXU9dL9mm6TScg03lqu/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "ccinp-24.1",
    "titre": "Transfert d’un satellite entre deux orbites circulaires",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "24.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1zlr5NinxfbMl-q0zeonA7wl3AG0oklRy/preview",
    "corrigeUrl": "https://drive.google.com/file/d/19WpjrhQ6dSBehkT2Hj7ZSAlcvTihNZBH/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-4.2",
    "titre": "Orbite terrestre ralentie et chute vers le Soleil",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "4.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1ps8cZSqXS-_L3VrPLj6yI6ge3MnPWJg2/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1nhFNGsS-x-Fq32KhKmzo9RTwLb70xA9W/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-15.1",
    "titre": "Loi de Kepler et période orbitale autour d’un cylindre massif",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "15.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1zREbujjAysZ3OK5wPNDZKscHz18bVqYs/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1J-28g7NP5D_GjvqZqOW4iYlZdjqLpHUv/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-3.2",
    "titre": "Altitude et énergie d’un satellite géostationnaire",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "3.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Hpd1GhaOjubRi47jKPK99141vw_cqclQ/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Z-sJ6L9uRdvU9F4zm5nNhlSJxOva3My1/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-20.2",
    "titre": "Lancement d’un projectile dans le champ de gravitation terrestre",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "20.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1pd3qgQOWt64ZLeVFHUHRnwGpYN5b7bEu/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1BuTsjqW5sTbvPRq4sEaJpAAjNlJlLkLp/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "sup-23.1",
    "titre": "Trajectoire d’une particule soumise à une force centrale",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "23.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/181-GW2cJrAEm2PSrUAu8Gf3P1n7vT1vY/preview",
    "corrigeUrl": "https://drive.google.com/file/d/10uv6cGL6psQJ8MA3ZwFHKqC7GllDDCH_/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-24.1",
    "titre": "Distance minimale d’approche d’une particule alpha",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "24.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch6",
    "chapitreTitre": "Mouvement dans un champ de forces centrales",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/17t1gziMafgK7TLqzzUCKEs5lHFbFmtJn/preview",
    "corrigeUrl": "https://drive.google.com/file/d/10mwKp9-dc_-IK7mj4IUEt5GDl-pyzN36/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-13.1",
    "titre": "Oscillations d’un piston et exposant adiabatique",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "13.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch4",
    "chapitreTitre": "Oscillateurs harmoniques",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "oscillateurs_mecaniques"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1KR8kaALxWoAsIm4iKIcuGZKFusqvLUdY/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1slQQ2rswYHk670nKEZuEKEk4hjQCC6he/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-23.1",
    "titre": "Oscillations amorties d’une bille dans un liquide",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "23.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch4",
    "chapitreTitre": "Oscillateurs harmoniques",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "oscillateurs_mecaniques"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1kJpsIr1ARkyao4XIHcHDjdXOr5akOOmN/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1iLlan6263p0xa9-u7TtvNiMVh9Czr4AV/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-5.2",
    "titre": "Oscillations planes d’une masse reliée à quatre ressorts",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "5.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch4",
    "chapitreTitre": "Oscillateurs harmoniques",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "oscillateurs_mecaniques"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1-F-aJrZkbOEUGVxFxjBhWDNLKYOWyitp/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1GlT37Wij2tAGWb-2PIKrd-rTEO2y0nqp/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-8.1",
    "titre": "Oscillations verticales d’un ballon flottant",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "8.1",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch4",
    "chapitreTitre": "Oscillateurs harmoniques",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "oscillateurs_mecaniques"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1EZB1w1UyGzI5WFng3a44ocoHWdYvoSAz/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1ezJd4C2pkp_8PvOUXJmLTz3NcglzGEO1/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "sup-24.2",
    "titre": "Petites oscillations d’un anneau sur un cerceau",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "24.2",
    "niveau": "Sup",
    "moduleId": "meca-sup",
    "moduleTitre": "Mécanique du Point Matériel",
    "chapitreId": "meca-sup-ch4",
    "chapitreTitre": "Oscillateurs harmoniques",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "oscillateurs_mecaniques"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1EGdjdl5iqM8cPLtUEiKLBpP6PBf8PpQy/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1feRZMalbo76cJ4ZVJMmwc6dRpePYmRGd/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-7.2",
    "titre": "Focale et profondeur de champ d’un appareil photo",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "7.2",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch2",
    "chapitreTitre": "Formation des images & Instruments d'optique",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_instruments"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1nVygABdipwlowB7WpMexOBsXsc6Nalmm/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1SCVTzYwxOkU55KRgqQ2xMHdpwNMVPy_P/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 9,
    "note": "Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé."
  },
  {
    "id": "mines-1.1",
    "titre": "Myopie et presbytie : correction par lunettes et lentilles",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "1.1",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch2",
    "chapitreTitre": "Formation des images & Instruments d'optique",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_instruments"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1CrFsoQr2x4m4LM-ydsYlsEzEgJ4IXOxD/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1r_HVjHj6Nbst-K8c-LRPteyH34rNOCTC/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "sup-1.2",
    "titre": "Formation de l’image et grossissement d’un microscope",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "1.2",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch2",
    "chapitreTitre": "Formation des images & Instruments d'optique",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_instruments"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1uYfcTouCW54QnJ5ZCAQO9srMyf-FQrYM/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1peSfjadOGJffEJBBVSlDmK9D2OoPcJ90/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-13.2",
    "titre": "Construire l’image d’un objet à travers une lentille convergente",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "13.2",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch2",
    "chapitreTitre": "Formation des images & Instruments d'optique",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_instruments"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1PXKS-WMQFf2FnB4GXAw8sbcYqRs9Wc8q/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1gDrVMZHABl49e98tqHx-M7FFb-SzlASu/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "sup-16.2",
    "titre": "Système afocal à deux lentilles et faisceau émergent",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "16.2",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch2",
    "chapitreTitre": "Formation des images & Instruments d'optique",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_instruments"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1D6dICNSKUynxGrxMbiD4HzsP_PwxT2_n/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1jEJPtI3f2fNl6YySbZKdT02K9lJYfj_B/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 3,
    "note": ""
  },
  {
    "id": "ccinp-3.1",
    "titre": "Déviation d’un rayon par une lame de verre",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "3.1",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch1",
    "chapitreTitre": "Les lois de l'optique géométrique & Réfraction",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_refraction"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1XZlwvNteQvJYULIuEDNDVuNCiM6crgMN/preview",
    "corrigeUrl": "https://drive.google.com/file/d/19JAt1rEcekoP2x6Hn5mPCic1xXzQcTN1/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-8.1",
    "titre": "Réflexion totale et ouverture d’une fibre à saut d’indice",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "8.1",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch1",
    "chapitreTitre": "Les lois de l'optique géométrique & Réfraction",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_refraction"
    ],
    "enonceUrl": "https://drive.google.com/file/d/16WDycdo41ngSFlYCsObbl72Y0WbKfzA2/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1_4ndGromGX6V6vB2c4gYHSsFZabrvNsq/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-15.1",
    "titre": "Détecteur de pluie par réflexion totale",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "15.1",
    "niveau": "Sup",
    "moduleId": "optique-sup",
    "moduleTitre": "Optique Géométrique",
    "chapitreId": "optique-sup-ch1",
    "chapitreTitre": "Les lois de l'optique géométrique & Réfraction",
    "themes": [
      "optique_ondes"
    ],
    "themePrincipal": "optique_ondes",
    "sousThemes": [
      "optique_geometrique_refraction"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1K-U-XmJZez7sFVwt8dB-69gt1Z--DOm5/preview",
    "corrigeUrl": "https://drive.google.com/file/d/13YFZN029hB6qK86rAsNLihyz7tbCgWiB/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-18.1",
    "titre": "Équilibre thermique d’un mélange d’eau et de glace",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "18.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch6",
    "chapitreTitre": "Changement de phase d'un corps pur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "changement_etat_corps_pur"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1OehKPz6LVqPN1ToAUEyzcjquPDP2L4Jv/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1xAkhWYmXsOXBVd7kbZo4mq8KqkXwgU1V/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-22.1",
    "titre": "Découpe laser d’une feuille d’aluminium : fusion et vaporisation",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "22.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch6",
    "chapitreTitre": "Changement de phase d'un corps pur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "changement_etat_corps_pur"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1rMWfEsMdqiOufqyd7V2kdQf_w42ZRwJ7/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Np4xs-Xtp1dLjJwvls18yYQGVKr5TSAs/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-7.2",
    "titre": "Compression d’une vapeur d’eau et liquéfaction",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "7.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch6",
    "chapitreTitre": "Changement de phase d'un corps pur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "changement_etat_corps_pur"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Knf2YSnMA_C_J7kZmZ9GhebboBJCCzE2/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1kP-IqNQ4TVakHgZLd06dHj2ez9MbYSna/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-12.2",
    "titre": "Congeler de l’eau liquide avec de la glace froide",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "12.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch6",
    "chapitreTitre": "Changement de phase d'un corps pur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "changement_etat_corps_pur"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TqGCBKwpE0wlkLVX6DXRXZkbIUG0oAEa/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1EQi3NMBwt_cnz9CCPQGWlngcy--_-zbE/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-20.1",
    "titre": "Équilibre liquide-vapeur dans deux compartiments diathermanes",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "20.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch6",
    "chapitreTitre": "Changement de phase d'un corps pur",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "changement_etat_corps_pur"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1401PW63ftA0aDE4Ls4_UP-WzNa80GGHP/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1MPtIfmkNYURbi-1Fp6MtvQ-cbpx5ZAt4/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-9.1",
    "titre": "Rendement du cycle de Stirling",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "9.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch5",
    "chapitreTitre": "Machines thermiques",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "machines_thermiques_cycles"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1KnEvunubrmWJ97-YJWezvBx8VUnbpHXG/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1q_-KIyhqrRb1Z873DBef07SpjCcP_vnq/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 10,
    "note": ""
  },
  {
    "id": "ccinp-17.1",
    "titre": "Bilan énergétique d’un cycle de moteur Diesel",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "17.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch5",
    "chapitreTitre": "Machines thermiques",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "machines_thermiques_cycles"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1VlrEPK2nHZSzR2lRT4hUC3OMC6C_MT6z/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1kGvGpUTfiwqZVetzZeIojNbHhkGAkVBs/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-1.2",
    "titre": "Cycle frigorifique d’un fluide liquide-vapeur",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "1.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch5",
    "chapitreTitre": "Machines thermiques",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "machines_thermiques_cycles"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1jcFVu9xrW5V5owHSolZ-_KksI_FVCsIA/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1VeLqGmWuG9MgQWP7gpgNM6UJoT9urNTF/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "sup-9.1",
    "titre": "Cycle moteur avec vaporisation et condensation de l’eau",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "9.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch5",
    "chapitreTitre": "Machines thermiques",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "machines_thermiques_cycles",
      "changement_etat_corps_pur"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1cMqyyIVDyi91IaVeaxRLmJ5fa_jtGWUr/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1WGHAGjVEPhkRs73BYGFEWVHzuVQI1OxD/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-17.2",
    "titre": "Rendement d’un cycle Diesel mixte",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "17.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch5",
    "chapitreTitre": "Machines thermiques",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "machines_thermiques_cycles"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1i2B30SlNzJfXZr5z_YwYZk8tEcVtw-eO/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1yYcQVTnWYFN47zWM9NfMXtFkGGa44vgf/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-21.1",
    "titre": "Bilan et rendement d’une machine à vapeur",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "21.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch5",
    "chapitreTitre": "Machines thermiques",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "machines_thermiques_cycles"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1_n6OxYVrg3wwn2-gcftXqOR6NIlUrMnJ/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1YoEnTmozTvCICT0JRXtfrVESQqmm__fS/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-23.1",
    "titre": "Détente adiabatique d’un gaz dans une tuyère et débit maximal",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "23.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch3",
    "chapitreTitre": "Premier principe de la thermodynamique",
    "themes": [
      "thermodynamique",
      "fluides"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "premier_second_principe",
      "dynamique_fluides_navier_stokes"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1aktcX_qhSQtLj2gnlcyeWBg6COy-KEW2/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1lm5QDaP4IVrUuiswtfMHOauDrIbb9-Qn/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-2.1",
    "titre": "Comparer le travail de plusieurs compressions d’un gaz parfait",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "2.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch3",
    "chapitreTitre": "Premier principe de la thermodynamique",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "premier_second_principe"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1cERN7c0MvVYJ9UH-udzQiS2qR8W_-GXz/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1ZTaOd1PtK7TrUVms2EvFoT_Vc1tFsnTt/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-6.1",
    "titre": "Chauffage d’un gaz sous un piston rappelé par un ressort",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "6.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch3",
    "chapitreTitre": "Premier principe de la thermodynamique",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "premier_second_principe"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1FBhNn8DGnuOmrf4G9xduixnL4lQx866Q/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1tOS5SrRYHnquN0ib70nZkZlT0NEDW4cX/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-13.1",
    "titre": "Transformations d’un gaz diatomique sous un piston",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "13.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch3",
    "chapitreTitre": "Premier principe de la thermodynamique",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "premier_second_principe"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1qk8OWZjj7ugcTU1z4-GR4N8cgj2Bqfh6/preview",
    "corrigeUrl": "https://drive.google.com/file/d/17Xklsg1N7r65CmPhMIMsShbUXZY_7xa9/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "mines-9.1",
    "titre": "Équilibre et production d’entropie dans un cylindre à piston et ressort",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "9.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch4",
    "chapitreTitre": "Second principe de la thermodynamique",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "premier_second_principe"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1rR9QaoqWotIUc5MYjkljT6NZ6Zyhrass/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1ZJuko81ZSCoCfZPUDTWSYcdjNc-UOPWZ/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-17.1",
    "titre": "Mesure du coefficient de Laplace par la méthode de Clément-Desormes",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "17.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch4",
    "chapitreTitre": "Second principe de la thermodynamique",
    "themes": [
      "thermodynamique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "premier_second_principe"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1X7F2R8hJWcDyts0IQIWDayHhh_Eold19/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1BHi7zaik6iPvukVCtDJKxJH3hgHoCrHx/preview",
    "pagesEnonce": 3,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-5.2",
    "titre": "Mesurer la densité de l’huile d’olive avec un tube en U",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "5.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Y58Dt8IKsJf5ar4-G1SmwV0YXGS2K_c4/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Oh73RpetfesfljzSgv2s784G4JBqL3dC/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-11.2",
    "titre": "Estimer la densité d’une pastèque flottante",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "11.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1gIIVMHoEYJGp5JHQi6_oKXipSnolkER1/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1HKHlPhMoEAmGQgVMRYVamzg1Hg3AxfsB/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 10,
    "note": "Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé."
  },
  {
    "id": "ccinp-15.2",
    "titre": "Pression et épaisseur de l’atmosphère de Titan",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "15.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1F7Fw3TC-lWmN2UauPP-PIp6qoWOlE6ZI/preview",
    "corrigeUrl": "https://drive.google.com/file/d/10YFbIIM6pTsE3rRHK9xWzp2Do0RjcXMC/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "mines-24.2",
    "titre": "Gravité et pression au cœur de la Terre",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "24.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1i8zwZ1wkUwoMzewelBcflxkPCZsNLw19/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1fzSooeFlcO_aq4iMjNrD3zrF3Qa5FVQ4/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "sup-3.1",
    "titre": "Masse molaire de l’air et pression avec l’altitude",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "3.1",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1qzxbkznzExZjUyBUohAYimP-1ww5R1O7/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1vyhrV9O8xBH8gL3b30i05G0hLX9He0fX/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "sup-4.2",
    "titre": "Force de séparation des hémisphères de Magdebourg",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "4.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/18MgAk_pF0r2iIMFJHelNu-1NU2eDrCVp/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1zVpHrQ2Lt5z1WL4v-frkDAm7umi4Ei_Z/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "sup-22.2",
    "titre": "Pression dans la troposphère du fond de vallée au Mont Blanc",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "22.2",
    "niveau": "Sup",
    "moduleId": "thermo-sup",
    "moduleTitre": "Thermodynamique Sup",
    "chapitreId": "thermo-sup-ch2",
    "chapitreTitre": "Statique des fluides",
    "themes": [
      "fluides",
      "thermodynamique"
    ],
    "themePrincipal": "fluides",
    "sousThemes": [
      "statique_fluides_archimede"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1F435HKHTaELEblY-eJ1jK4b8waKG3Rkc/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1PVpKktV83tKVj-SaEvl9-H6i-rl813Ux/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 4,
    "note": ""
  },
  {
    "id": "ccinp-7.1",
    "titre": "Champs et énergie dans une ligne coaxiale",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "7.1",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch2",
    "chapitreTitre": "Magnétostatique - Champ Créé par les Courants",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "magnetostatique_ampere_dipole",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TR2NIv8QdckYShY-la0Lti-3bDS_bJas/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1k6Ma8NCY4Ga1s_I1A3BRMwFZZfaweZmX/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "sup-5.2",
    "titre": "Champ magnétique et lignes de champ des bobines de Helmholtz",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "5.2",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch2",
    "chapitreTitre": "Magnétostatique - Champ Créé par les Courants",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "magnetostatique_ampere_dipole"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1c31wMI6mAXxmmA80U3R_bWbJrABK8L8L/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1BlrYk-YbFqBHFRXjB2p3mXyxTXF1ly0i/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-12.2",
    "titre": "Capacité et inductance linéiques d’un câble coaxial",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "12.2",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch1",
    "chapitreTitre": "Électrostatique - Champ & Potentiel",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "electrostatique_gauss_dipole",
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1UeogiUOyB2cgbGqjZB22zFK-xCUUf9vl/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1OZDAswBofAGRh_8f8qd0ZtderfEuhyBH/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 9,
    "note": "Le livre mentionne une planche en couleur. Le visuel présent dans les pages de l’exercice est conservé."
  },
  {
    "id": "mines-7.2",
    "titre": "Franchissement d’une couche chargée par une particule",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "7.2",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch1",
    "chapitreTitre": "Électrostatique - Champ & Potentiel",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "electrostatique_gauss_dipole"
    ],
    "enonceUrl": "https://drive.google.com/file/d/154f56ugiIRC9OwFHZ11c05516D9nSmgo/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1xeTWoMKhee4a9nlC4L30f7OUFmzyUMHn/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "mines-11.2",
    "titre": "Potentiel au centre d’un carré de charges et mouvement d’une particule",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "11.2",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch1",
    "chapitreTitre": "Électrostatique - Champ & Potentiel",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "electrostatique_gauss_dipole"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1xhtA3w2QfFbI-bBGs8H7LvlGojOMDArZ/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1uGWfditwNe6CjVTUX7S-t5tNItrxnuis/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 12,
    "note": ""
  },
  {
    "id": "mines-12.1",
    "titre": "Capacité et couple électrostatique d’un condensateur à armatures inclinées",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "12.1",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch1",
    "chapitreTitre": "Électrostatique - Champ & Potentiel",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "electrostatique_gauss_dipole"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Jm9jTSw_AldwAPKCTVL9dgOA24RX5sym/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1H04jO9mde9mxrJ9b5JyQr8Y6YX_0jn6i/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "mines-14.2",
    "titre": "Force d’interaction entre deux dipôles électrostatiques",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "14.2",
    "niveau": "Sup",
    "moduleId": "em-sup",
    "moduleTitre": "Électromagnétisme Sup",
    "chapitreId": "em-sup-ch1",
    "chapitreTitre": "Électrostatique - Champ & Potentiel",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "electrostatique_gauss_dipole"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1xMS9xnHcuzX7sEZWE1A_uyVdaYk7AKeB/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1akt5ByuY_lIDongfjZ4Nj_xCleCsojSU/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-11.1",
    "titre": "Période et rapport cyclique d’un oscillateur à amplificateur opérationnel",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "11.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch6",
    "chapitreTitre": "Amplificateur opérationnel (AOP / ALI)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "aop_ali_montages"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Dxl8VmloR3S9whVGN7nlA_2fEnWhClKw/preview",
    "corrigeUrl": "https://drive.google.com/file/d/13cci229BObjnfWBGO675JIe1VE8W1eyY/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-19.1",
    "titre": "Fonction de transfert d’un filtre à amplificateur opérationnel",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "19.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch6",
    "chapitreTitre": "Amplificateur opérationnel (AOP / ALI)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "aop_ali_montages",
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1R2KqxOZkTtSgLOHunn-jE3MIJzIap1Cs/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1lILdaoRyEvskAREw7591kbBpOB71RJ_T/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 11,
    "note": ""
  },
  {
    "id": "mines-11.1",
    "titre": "Filtre actif à amplificateur opérationnel : réponses harmonique et temporelle",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "11.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch6",
    "chapitreTitre": "Amplificateur opérationnel (AOP / ALI)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "aop_ali_montages",
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1zKz_gUNKz2pbte1_YHBHt60M7WxLfdjf/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1TIt0IUhFyztqOhmX-RFbrnPNl-a6x-k3/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 12,
    "note": ""
  },
  {
    "id": "sup-1.1",
    "titre": "Identifier deux circuits à partir d’oscillogrammes sinusoïdaux",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "1.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch4",
    "chapitreTitre": "Circuits linéaires en régime sinusoïdal forcé (RSF)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "regime_sinusoidal_resonance"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Ir6W9Hy_fmFULeEGF21LEvyzgeguL6_J/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Mz2r01VUZ0njt6YXKy0rrOHTRYi_I7aU/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "sup-17.1",
    "titre": "Mesurer fréquence et déphasage sur un circuit alternatif",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "17.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch4",
    "chapitreTitre": "Circuits linéaires en régime sinusoïdal forcé (RSF)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "regime_sinusoidal_resonance"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TJu0PYTBMxQER5JcM18G24RmdyMQCV13/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1l5vYS0XDizSVIOsw1OPRgXEhCN2rnw_b/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-22.1",
    "titre": "Résonance d’impédance d’un circuit RLC en régime forcé",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "22.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch4",
    "chapitreTitre": "Circuits linéaires en régime sinusoïdal forcé (RSF)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "regime_sinusoidal_resonance",
      "regimes_transitoires_rc_rl_rlc"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1o_8Pod8Ekjhl0eNQ8d-GlJp_vNuY_YtE/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1WKlDQ-M5WaYnc2oG-bCZshgb83ooBgGD/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-16.1",
    "titre": "Identifier un filtre actif à partir de son diagramme de Bode",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "16.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1nwfmdJVkLGa7nbr47Knp6MHgyMiQQOvs/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1wIIgecGTLf7oaa08hMwcRV6SGOFP72Nk/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-7.1",
    "titre": "Résonance et filtrage par un circuit RLC série",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "7.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode",
      "regimes_transitoires_rc_rl_rlc"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1MEiLGZCmRSY9MoDbPa2i0oURBz8iAqSi/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Td1poSivg9PsJ53Z1o3oZHQq_ZvYOSQs/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-8.2",
    "titre": "Dimensionner un filtre à partir de son pic et de sa bande passante",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "8.2",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1byb-365uQky1nUmpXC31HvNiyYb2EfLK/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1UTwUZQNe1LdrbUEczgK0zBX3ZLyY1VqY/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-11.2",
    "titre": "Diagramme de Bode et mesure sur un oscillogramme",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "11.2",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TKmFhkMfxFYy5yBAn_lPQ3gxXNpvjUrw/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1HjonVzbzrKsqZIi1Yox8kzkGF9PYudFq/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-12.1",
    "titre": "Fonction de transfert et nature d’un filtre passif",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "12.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1ErXAgfxFcK2EcP2tWeK1ISeeyy47Z4TC/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1hDoB0LeY0Q1BiMRgdbm6OO89uQD_PH3k/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-15.2",
    "titre": "Retrouver un circuit RLC à partir d’un diagramme de Bode",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "15.2",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode",
      "regimes_transitoires_rc_rl_rlc"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1GehUImtb7ZNUcbPhyMMi4BV8mo6piLBa/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1l73uKN2BsyvrmneAz7YAH4mDzhtazhp2/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-18.2",
    "titre": "Identifier les composants d’un filtre par ses asymptotes",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "18.2",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch5",
    "chapitreTitre": "Filtrage linéaire",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "filtrage_lineaire_bode"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1BBHxaVXijuMYdQOd0QnXtdIuygCEBpNd/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1Dd2nhNGLADcvS7DuuKgbsRSQaJupG_6q/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-7.1",
    "titre": "Oscillations libres d’un circuit LC à deux bobines couplées",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "7.1",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch3",
    "chapitreTitre": "Régime transitoire (RC, RL, RLC)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "regimes_transitoires_rc_rl_rlc"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1FnhVm4M_v6iFo5KgrVLl3OHZ4xsLIqY6/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1zSq8WnYGdon9u_4O3tHaiGuG9w1SNPvq/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-21.2",
    "titre": "Régime transitoire d’un circuit RLC à la mise sous tension",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "21.2",
    "niveau": "Sup",
    "moduleId": "elec-sup",
    "moduleTitre": "Électronique & Électrocinétique",
    "chapitreId": "elec-sup-ch3",
    "chapitreTitre": "Régime transitoire (RC, RL, RLC)",
    "themes": [
      "electronique"
    ],
    "themePrincipal": "electronique",
    "sousThemes": [
      "regimes_transitoires_rc_rl_rlc"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1MimidHubN-2EdnlV214-6MNpOX2uiYY_/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1QTljxmBtQtKhtLLG2gh42GPi0QWlsWlg/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-12.1",
    "titre": "Suivi cinétique de l’hydrolyse du chlorure de tert-butyle",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "12.1",
    "niveau": "Chimie",
    "moduleId": "chimie-comp",
    "moduleTitre": "Chimie générale",
    "chapitreId": "chimie-cinetique-ch4",
    "chapitreTitre": "Cinétique chimique",
    "themes": [
      "chimie_solutions"
    ],
    "themePrincipal": "chimie_solutions",
    "sousThemes": [
      "cinetique_chimique"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1mX9kE-hHlqTlM-km5k0SZA1q6mhoXB25/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1AI4LawHfPkK9Ug-MHI3HV7ukIUmFs7K2/preview",
    "pagesEnonce": 2,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-6.1",
    "titre": "Diagramme potentiel-pH de l’aluminium",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "6.1",
    "niveau": "Chimie",
    "moduleId": "chimie-comp",
    "moduleTitre": "Chimie générale",
    "chapitreId": "chimie-electrochimie-ch6",
    "chapitreTitre": "Oxydoréduction et diagrammes potentiel-pH",
    "themes": [
      "chimie_solutions"
    ],
    "themePrincipal": "chimie_solutions",
    "sousThemes": [
      "electrochimie_piles_eph_courbes_ie"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1YvPTqJlPJoBqLqm99eQgjUlXtAk_IQMh/preview",
    "corrigeUrl": "https://drive.google.com/file/d/12aLdom3fuwiB0eh4m3IXh1AYGBC_5bfJ/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-8.1",
    "titre": "Diagramme potentiel-pH du nickel",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "8.1",
    "niveau": "Chimie",
    "moduleId": "chimie-comp",
    "moduleTitre": "Chimie générale",
    "chapitreId": "chimie-electrochimie-ch6",
    "chapitreTitre": "Oxydoréduction et diagrammes potentiel-pH",
    "themes": [
      "chimie_solutions"
    ],
    "themePrincipal": "chimie_solutions",
    "sousThemes": [
      "electrochimie_piles_eph_courbes_ie"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1OzovT4V99NYiUHQYyrrvQvhO-yV0s_LX/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1WR5VXnwyJdxeackbsEDwhb9DxO8h8sgD/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-14.1",
    "titre": "Cristallographie et diagramme potentiel-pH du cuivre",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "14.1",
    "niveau": "Chimie",
    "moduleId": "chimie-comp",
    "moduleTitre": "Chimie générale",
    "chapitreId": "chimie-electrochimie-ch6",
    "chapitreTitre": "Oxydoréduction et diagrammes potentiel-pH",
    "themes": [
      "chimie_solutions",
      "chimie_archi"
    ],
    "themePrincipal": "chimie_solutions",
    "sousThemes": [
      "electrochimie_piles_eph_courbes_ie",
      "cristallographie_solides"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1MFZIOGhjav1OrJLOExtYx4JrfSy6f-Xb/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1F-faTYOvGXJCnvxF36StlPGJ3beNdZKJ/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "ccinp-20.1",
    "titre": "Configuration électronique et chimie de l’argent",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "20.1",
    "niveau": "Chimie",
    "moduleId": "chimie-comp",
    "moduleTitre": "Chimie générale",
    "chapitreId": "chimie-archi-ch1",
    "chapitreTitre": "Structure de la matière",
    "themes": [
      "chimie_archi"
    ],
    "themePrincipal": "chimie_archi",
    "sousThemes": [
      "atomistique_liaisons_om"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1Gt8MepCschtV75E7s-G7G28uVMmeVKXk/preview",
    "corrigeUrl": "https://drive.google.com/file/d/10CJGvrg_Q4DM8D_AUiCFdXi0POd9vZgb/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "ccinp-2.1",
    "titre": "Synthèse de l’ammoniac et déplacement d’équilibre",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "2.1",
    "niveau": "Chimie",
    "moduleId": "chimie-comp",
    "moduleTitre": "Chimie générale",
    "chapitreId": "chimie-thermo-ch3",
    "chapitreTitre": "Équilibres et thermochimie",
    "themes": [
      "chimie_solutions",
      "thermodynamique"
    ],
    "themePrincipal": "chimie_solutions",
    "sousThemes": [
      "thermochimie_equilibres_ellingham"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1fJh2M4wBENJu9QMlbGkt95PAkAn4ksNr/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1wgE-twlIyX8UFpKdG_oGjlhYc5XKL0Kr/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 12,
    "note": ""
  },
  {
    "id": "mines-8.2",
    "titre": "Énergie gravitationnelle d’un astre et stabilité d’une étoile à neutrons",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "8.2",
    "niveau": "Spé",
    "moduleId": "meca-solide-comp",
    "moduleTitre": "Astrophysique",
    "chapitreId": "astro-ch1",
    "chapitreTitre": "Astrophysique",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "astrophysique_gravitation",
      "forces_centrales_kepler"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1VJjJ8u-nlkvVPCYaucvTCkktxtOGmjb1/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1dxLQWtTbJJy8c4zf6YpQIWdXBPhYRY2i/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "mines-13.1",
    "titre": "Chute d’une barre rigide et condition de non-glissement",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "13.1",
    "niveau": "Spé",
    "moduleId": "meca-solide-comp",
    "moduleTitre": "Mécanique",
    "chapitreId": "meca-solide-ch1",
    "chapitreTitre": "Mécanique du solide",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "moment_cinetique_solide"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1unN3ewBCzjE0qATzPYyOGH168R-c5Y1Z/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1VwaxDHXxshBIUC6XfME7Hdv5FM_PaSvW/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-18.2",
    "titre": "Fluctuations de vitesse d’un moteur et rôle du volant d’inertie",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "18.2",
    "niveau": "Spé",
    "moduleId": "meca-solide-comp",
    "moduleTitre": "Mécanique",
    "chapitreId": "meca-solide-ch1",
    "chapitreTitre": "Mécanique du solide",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "moment_cinetique_solide"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1KFKyqFGFaoj-l_IQTGqoMsqcQdtyO3q6/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1_nN4kZYGQd_6zp78PdtIl24848KjCyR-/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "sup-18.1",
    "titre": "Oscillations d’une tige mobile à l’intérieur d’un cercle",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "18.1",
    "niveau": "Spé",
    "moduleId": "meca-solide-comp",
    "moduleTitre": "Mécanique",
    "chapitreId": "meca-solide-ch1",
    "chapitreTitre": "Mécanique du solide",
    "themes": [
      "mecanique"
    ],
    "themePrincipal": "mecanique",
    "sousThemes": [
      "moment_cinetique_solide"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1vaLXZKlH332awR9KPIm-US4Cfou0e85Y/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1IzO1BUqucJ6lpcnAcNaIOYHL8AGSiSOa/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "ccinp-5.1",
    "titre": "Réception d’une onde électromagnétique par une antenne cadre",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "5.1",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Physique des ondes",
    "chapitreId": "em-ondes-lignes-ch3",
    "chapitreTitre": "Ondes électromagnétiques et lignes",
    "themes": [
      "electromagnetisme",
      "optique_ondes"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1TPzhvDXbwulGqLUEtFik6kj21VQmY-iS/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1l0aLejzd-akDSf-gGaGhKUUIUQgj1TGr/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 10,
    "note": ""
  },
  {
    "id": "ccinp-6.2",
    "titre": "Propagation sur une ligne électrique bifilaire",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "6.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Physique des ondes",
    "chapitreId": "em-ondes-lignes-ch3",
    "chapitreTitre": "Ondes électromagnétiques et lignes",
    "themes": [
      "electromagnetisme",
      "optique_ondes"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "ondes_electromagnetiques_milieux"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1QwB8gb0BCe5FC_bzIEy5strfJ2tV1sCW/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1sLQ4voAQwiBjO_Zah7DBRN6vKHb0lMNl/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "mines-23.2",
    "titre": "Énergie interne et capacité thermique d’un système à deux niveaux",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "23.2",
    "niveau": "Spé",
    "moduleId": "thermo-stat-comp",
    "moduleTitre": "Thermodynamique",
    "chapitreId": "thermo-stat-ch1",
    "chapitreTitre": "Physique statistique",
    "themes": [
      "thermodynamique",
      "quantique"
    ],
    "themePrincipal": "thermodynamique",
    "sousThemes": [
      "physique_statistique_boltzmann"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1-_FPyDuGSyP2OiRvg3e1s-yyexMzJT0q/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1HDg8Ol3SI_QBeRQZ3iApE503NLPzXd8F/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-2.2",
    "titre": "Tension induite près d’une ligne haute tension",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "2.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1pCAxXiJFq74A7N6PU762FEA765xSiiEu/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1dx3naSUOQKPPmdHFrLYciasDZjowGQ_v/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-8.2",
    "titre": "Inductance mutuelle d’une bobine et d’un solénoïde",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "8.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1OFnaacnJQRplrC_ZQuiAuYJXga4db_wF/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1-RJsJ2ABFfGK4F8wK-jbz2CL_cUScnu7/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-13.2",
    "titre": "Courants induits dans un disque conducteur",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "13.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1VTQfA1B0vzdZr6YDgbMC5RR4buQ-mJp-/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1eEV8Q1rgB3W2JHpM21tRv4am9Xqz-FWJ/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "ccinp-15.1",
    "titre": "Barre conductrice mobile sur des rails de Laplace",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "15.1",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1ksYoc0dG9VuV9-2LMks56IIDdu9jyVBr/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1XibcjrK3TCcVLclxQ1hMNngOQnFua3Ph/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "ccinp-19.2",
    "titre": "Freinage magnétique d’un cadre conducteur en chute",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "19.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1d197BbW2eCNQn41XnVXs-bhNvSCiNSbH/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1_x8XpCtuys7lUtjUhGw-lcUqtmIrLp1i/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-2.2",
    "titre": "Tige conductrice mobile dans un champ magnétique",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "2.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1ANpSoR94-1G3sgeUDJAgGjYp9Z8VfkUy/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1FsdxI0ju6RezaqirQ9gkbDVTmcOdL_wm/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-6.2",
    "titre": "Chute d’une tige conductrice sur des rails verticaux",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "6.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1lXa9f3vpB3rSlwEhJF5Jq5mkePn5bYUC/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1iBouZMybx_fMOFbHXMd8cSnaQ8o_-TNL/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 5,
    "note": ""
  },
  {
    "id": "sup-9.2",
    "titre": "Tige mobile sur des rails en V avec générateur",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "9.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1hbyacdpCSykdQqw2OHbndv3qqx2p_kOB/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1fZRUkItj-40BPISUgL4YxJQCZ5KslAvH/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 6,
    "note": ""
  },
  {
    "id": "sup-10.1",
    "titre": "Origine et effets de l’induction électromagnétique",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "10.1",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/17RIN5UrZuUvn3fBKubgpaXYN_Mevuv8i/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1j9b3vq46PYkXEiaY-Lj6QkivzzD1QUG8/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 7,
    "note": ""
  },
  {
    "id": "sup-14.1",
    "titre": "Oscillations et amortissement d’un cadre conducteur suspendu",
    "recueil": "Sup à Spé",
    "referenceSource": "Florence Depaquit-Debieuvre, Physique de la Sup à la Spé",
    "exerciceSource": "14.1",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-induction-ch1",
    "chapitreTitre": "Induction et conversion électromécanique",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "induction_electromagnetique_laplace"
    ],
    "enonceUrl": "https://drive.google.com/file/d/11gY0kRWV2Q1PyHYle3LuQ4xs9ycaV26g/preview",
    "corrigeUrl": "https://drive.google.com/file/d/15uN2MFNQLd82u1yGhVo373oTbD72u_JI/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 8,
    "note": ""
  },
  {
    "id": "ccinp-10.2",
    "titre": "Cycle d’hystérésis d’un tore ferromagnétique",
    "recueil": "CCINP PSI",
    "referenceSource": "Cédric Enjolras, CCINP Physique-Chimie, Ellipses, 2018",
    "exerciceSource": "10.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-materiaux-ch2",
    "chapitreTitre": "Matériaux magnétiques et hystérésis",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "materiaux_magnetiques_ferro"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1MtrCb65MuLiuxkkMadSMidsrnDKPSrIv/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1V80qswerf51os9LpYxntyZP4_U9l99_a/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 9,
    "note": ""
  },
  {
    "id": "mines-22.2",
    "titre": "Aimantation d’un solide à deux états et transition ferromagnétique",
    "recueil": "Mines-Ponts",
    "referenceSource": "Marc Venturi, Mines-Ponts Physique, Ellipses",
    "exerciceSource": "22.2",
    "niveau": "Spé",
    "moduleId": "em-induction-comp",
    "moduleTitre": "Électromagnétisme",
    "chapitreId": "em-materiaux-ch2",
    "chapitreTitre": "Matériaux magnétiques et hystérésis",
    "themes": [
      "electromagnetisme"
    ],
    "themePrincipal": "electromagnetisme",
    "sousThemes": [
      "materiaux_magnetiques_ferro"
    ],
    "enonceUrl": "https://drive.google.com/file/d/1PEurvAdX1JhK4PLJEATmofGODnRVv6rU/preview",
    "corrigeUrl": "https://drive.google.com/file/d/1S1NKHnmK2PxJazcGL1SagJFgDZMoT11R/preview",
    "pagesEnonce": 1,
    "pagesCorrige": 10,
    "note": ""
  }
];
