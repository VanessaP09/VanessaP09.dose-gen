import { describe, expect, it } from 'vitest';
import { SUPPORTED_GENES } from '@/data/pgxRules';
import { interpretPGxTest } from '@/engines/pharmacogenomics';

describe('Module B: Pharmacogenomic Analysis Engine', () => {
  it('supports all 8 required pharmacogenes with gene-specific phenotype categories', () => {
    expect(SUPPORTED_GENES).toEqual([
      'CYP2D6',
      'CYP2C19',
      'CYP2C9',
      'CYP3A5',
      'TPMT',
      'DPYD',
      'SLCO1B1',
      'VKORC1',
    ]);
  });

  it('maps CYP2C19 *2/*2 to Poor Metabolizer with CPIC clopidogrel reference', () => {
    const res = interpretPGxTest(
      { gene: 'CYP2C19', genotype: 'c.681G>A (A/A)', diplotype: '*2/*2' },
      'med-clopidogrel'
    );
    expect(res.interpretationStatus).toBe('MAPPED');
    expect(res.predictedPhenotype).toBe('Poor Metabolizer');
    expect(res.severity).toBe('critical');
    expect(res.guidelineReference?.sourceOrg).toBe('CPIC');
  });

  it('uses Function taxonomy for SLCO1B1 and Sensitivity taxonomy for VKORC1', () => {
    const slco = interpretPGxTest(
      { gene: 'SLCO1B1', genotype: 'c.521T>C', diplotype: '*5/*5' },
      'med-simvastatin'
    );
    expect(slco.predictedPhenotype).toBe('Poor Function');

    const vkorc1 = interpretPGxTest(
      { gene: 'VKORC1', genotype: '-1639 A/A', diplotype: 'A/A (-1639G>A)' },
      'med-warfarin'
    );
    expect(vkorc1.predictedPhenotype).toBe('High Warfarin Sensitivity');
  });

  it('maps DPYD *1/*2A and TPMT *1/*3A and CYP3A5 *1/*1 accurately', () => {
    const dpyd = interpretPGxTest(
      { gene: 'DPYD', genotype: 'c.1905+1G>A', diplotype: '*1/*2A' },
      'med-fluorouracil'
    );
    expect(dpyd.predictedPhenotype).toContain('Intermediate Metabolizer');
    expect(dpyd.severity).toBe('critical');

    const tpmt = interpretPGxTest(
      { gene: 'TPMT', genotype: 'het', diplotype: '*1/*3A' },
      'med-azathioprine'
    );
    expect(tpmt.predictedPhenotype).toBe('Intermediate Metabolizer');

    const cyp3a5 = interpretPGxTest(
      { gene: 'CYP3A5', genotype: '*1/*1', diplotype: '*1/*1' },
      'med-tacrolimus'
    );
    expect(cyp3a5.predictedPhenotype).toBe('Normal Expresser');
  });

  it('refuses to infer phenotype from incomplete or unknown diplotypes', () => {
    const res = interpretPGxTest({ gene: 'CYP2D6', genotype: 'Partial', diplotype: '*1/?' });
    expect(res.interpretationStatus).toBe('INSUFFICIENT DATA');
    expect(res.predictedPhenotype).toContain('Indeterminate');
    expect(res.guidelineReference).toBeNull();
  });
});
