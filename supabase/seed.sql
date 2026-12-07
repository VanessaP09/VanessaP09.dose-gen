-- DOSEGEN Phase 2: Synthetic Academic Seed Data
-- All patient records are strictly synthetic (is_demo = true).

INSERT INTO public.scientific_references (code, source_org, title, authors_or_body, publication_year, identifier, url, summary)
VALUES
  ('REF-CPIC-CYP2C19-CLOP', 'CPIC', 'Clinical Pharmacogenetics Implementation Consortium Guideline for CYP2C19 Genotype and Clopidogrel Therapy: 2022 Update', 'Lee CR, Luzum JA, Sangkuhl K, et al.', 2022, 'PMID: 35034351', 'https://cpicpgx.org/guidelines/guideline-for-clopidogrel-and-cyp2c19/', 'Recommends alternative antiplatelet therapy in CYP2C19 poor and intermediate metabolizers for ACS/PCI.'),
  ('REF-CPIC-DPYD-FP', 'CPIC', 'CPIC Guideline for Fluoropyrimidines and DPYD (2017 Update)', 'Amstutz U, Henricks LM, Offer SM, et al.', 2018, 'PMID: 29152729', 'https://cpicpgx.org/guidelines/guideline-for-fluoropyrimidines-and-dpyd/', 'Links DPYD activity score to severe fluoropyrimidine toxicity risk.'),
  ('REF-CPIC-SLCO1B1-STATIN', 'CPIC', 'CPIC Guideline for SLCO1B1, ABCG2, and CYP2C9 and Statin-Associated Musculoskeletal Symptoms', 'Cooper-DeHoff RM, Niemi M, Ramsey LB, et al.', 2022, 'PMID: 35152405', 'https://cpicpgx.org/guidelines/cpic-guideline-for-statins/', 'Documents elevated simvastatin acid exposure and myopathy risk in SLCO1B1 decreased/poor function.'),
  ('REF-CPIC-WARFARIN', 'CPIC', 'CPIC Guideline for Pharmacogenetics-Guided Warfarin Dosing: 2017 Update', 'Johnson JA, Caudle KE, Gong L, et al.', 2017, 'PMID: 28198005', 'https://cpicpgx.org/guidelines/guideline-for-warfarin-and-cyp2c9-and-vkorc1/', 'Integrates CYP2C9 and VKORC1 -1639G>A sensitivity into warfarin sensitivity evaluation.'),
  ('REF-CPIC-TPMT-THIO', 'CPIC', 'CPIC Guideline for Thiopurine Dosing Based on TPMT and NUDT15 Genotypes: 2018 Update', 'Relling MV, Schwab M, Whirl-Carrillo M, et al.', 2019, 'PMID: 30447069', 'https://cpicpgx.org/guidelines/guideline-for-thiopurines-and-tpmt/', 'Addresses myelosuppression risk in TPMT intermediate and poor metabolizers.'),
  ('REF-CPIC-CYP2D6-COD', 'CPIC', 'CPIC Guideline for Opioids and CYP2D6, OPRM1, and COMT', 'Crews KR, Monte AA, Huddart R, et al.', 2021, 'PMID: 33387367', 'https://cpicpgx.org/guidelines/cpic-guideline-for-codeine-and-cyp2d6/', 'Describes lack of codeine analgesia in CYP2D6 poor metabolizers and toxicity risk in ultrarapid metabolizers.'),
  ('REF-PK-CG', 'PK_LITERATURE', 'Prediction of creatinine clearance from serum creatinine', 'Cockcroft DW, Gault MH', 1976, 'Nephron 1976;16(1):31-41', 'https://pubmed.ncbi.nlm.nih.gov/1244564/', 'Classic Cockcroft-Gault renal clearance estimation formula.'),
  ('REF-PK-MOSTELLER', 'PK_LITERATURE', 'Simplified calculation of body-surface area', 'Mosteller RD', 1987, 'N Engl J Med 1987;317(17):1098', 'https://pubmed.ncbi.nlm.nih.gov/3657876/', 'Mosteller BSA formula: sqrt((height_cm * weight_kg) / 3600).')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.patients (mrn, full_name, date_of_birth, sex, ethnicity_ancestry, is_demo, notes)
VALUES
  ('SYN-001', 'Elena Vance (Demo)', '1972-04-18', 'female', 'European Ancestry (Synthetic)', TRUE, 'Synthetic cardiology case demonstrating CYP2C19 poor metabolizer status.'),
  ('SYN-002', 'Marcus Chen (Demo)', '1958-11-03', 'male', 'East Asian Ancestry (Synthetic)', TRUE, 'Synthetic oncology/renal profile demonstrating DPYD *1/*2A and Stage 3b CKD.'),
  ('SYN-003', 'Amara Okafor (Demo)', '1965-07-22', 'female', 'African Ancestry (Synthetic)', TRUE, 'Synthetic anticoagulation & lipid profile with CYP2C9/VKORC1 & SLCO1B1 variants.'),
  ('SYN-004', 'David Lindqvist (Demo)', '1981-02-14', 'male', 'Northern European (Synthetic)', TRUE, 'Synthetic hepatic impairment (Child-Pugh B) demonstration case.')
ON CONFLICT (mrn) DO NOTHING;
