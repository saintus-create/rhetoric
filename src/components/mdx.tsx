import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { BibliographyCard, SeeAlsoCard, SeeAlsoLink } from './encyclopedia';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    BibliographyCard,
    SeeAlsoCard,
    SeeAlsoLink,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
