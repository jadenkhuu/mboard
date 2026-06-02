import { describe, it, expect } from 'vitest';
import { slugify, sourceFilename, edgeMapFilename, descriptionToSlug } from '../../src/output/filenames';

describe('slugify', () => {
  it('kebab-cases simple labels', () => {
    expect(slugify('Brand logo')).toBe('brand-logo');
    expect(slugify('Color palette source')).toBe('color-palette-source');
  });
  it('strips punctuation and collapses spaces', () => {
    expect(slugify('  Hero shot!! v2  ')).toBe('hero-shot-v2');
  });
  it('falls back to "image" for empty input', () => {
    expect(slugify('')).toBe('image');
    expect(slugify('!!!')).toBe('image');
  });
});

describe('descriptionToSlug', () => {
  it('uses the first few words of a longer description', () => {
    expect(descriptionToSlug('Primary brand logo, navy on cream, used in hero')).toBe('primary-brand-logo-navy-on');
  });
  it('passes through short descriptions unchanged', () => {
    expect(descriptionToSlug('Brand logo')).toBe('brand-logo');
  });
  it('falls back to "image" when null', () => {
    expect(descriptionToSlug(null)).toBe('image');
  });
});

describe('sourceFilename', () => {
  it('produces NN-<slug>.<ext>', () => {
    expect(sourceFilename(1, 'Brand logo', 'png')).toBe('01-brand-logo.png');
    expect(sourceFilename(10, 'Hero', 'jpg')).toBe('10-hero.jpg');
  });
  it('truncates long descriptions to the first 5 words', () => {
    expect(sourceFilename(2, 'Primary brand logo on cream background', 'png'))
      .toBe('02-primary-brand-logo-on-cream.png');
  });
  it('uses "image" for null description', () => {
    expect(sourceFilename(3, null, 'jpg')).toBe('03-image.jpg');
  });
});

describe('edgeMapFilename', () => {
  it('appends -edges.png regardless of source extension', () => {
    expect(edgeMapFilename(1, 'Brand logo')).toBe('01-brand-logo-edges.png');
    expect(edgeMapFilename(2, null)).toBe('02-image-edges.png');
  });
});
