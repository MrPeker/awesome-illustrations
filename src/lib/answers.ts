import { joinNames } from './collections';
import { formatLabel, licenseLabel } from './labels';
import type { Resource } from './types';

const NAMED_LICENSES = new Set(['MIT', 'Apache-2.0', 'CC0', 'CC-BY-4.0', 'CC-BY-SA-4.0']);

function describePrice({ name, priceModel, pricingNotes }: Resource): string {
  const summary =
    priceModel === 'paid' ? `No. ${name} is a paid library.`
    : priceModel === 'free' || priceModel === 'open-source' ? `Yes. ${name} is free.`
    : `Partly. ${name} has free files and paid files.`;
  return [summary, pricingNotes].filter(Boolean).join(' ');
}

function describeUse({ license, commercialUse, commercialUseNote, attributionRequired }: Resource): string {
  const licenseName = NAMED_LICENSES.has(license) ? `The ${licenseLabel(license).split(',')[0]} license` : 'The license';
  const use = commercialUseNote ? `${commercialUseNote}.` : commercialUse ? `Yes. ${licenseName} allows commercial use.` : 'No.';
  return `${use} ${attributionRequired ? 'You must give credit.' : 'You do not need to give credit.'}`;
}

export function answerQuestions(resource: Resource, alternatives: Resource[]): { question: string; answer: string }[] {
  const { name, formats, sourceFilesAvailable } = resource;
  const files = new Intl.ListFormat('en').format([...new Set(formats.map(formatLabel))]);
  return [
    { question: `Is ${name} free?`, answer: describePrice(resource) },
    { question: `Can I use ${name} in a commercial project?`, answer: describeUse(resource) },
    { question: `Which files does ${name} have?`, answer: `${files}.${sourceFilesAvailable ? ' Source files are included.' : ''}` },
    ...(alternatives.length ? [{ question: `What can I use instead of ${name}?`, answer: `${joinNames(alternatives)} ${alternatives.length === 1 ? 'is' : 'are'} the closest in this directory.` }] : []),
  ];
}
