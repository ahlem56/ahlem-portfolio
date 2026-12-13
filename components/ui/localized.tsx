"use client";
import { cloneElement, type ReactElement, type ReactNode } from 'react';
import { useTextTranslation } from '@/providers/language-provider';
export function L({ children }: { children: ReactNode }) {
  const t = useTextTranslation();
  const render = (node: ReactNode): ReactNode => typeof node === 'string' ? t(node) : Array.isArray(node) ? node.map(render) : node;
  return render(children);
}
export function LocalizedProps({ children }: { children: ReactElement }) {
  const t = useTextTranslation();
  const element = children as ReactElement<Record<string, unknown>>;
  const props: Record<string,string> = {};
  for (const name of ['aria-label','aria-description','aria-valuetext','alt','title','placeholder']) if (typeof element.props[name] === 'string') props[name] = t(element.props[name] as string);
  return cloneElement(element,props);
}
