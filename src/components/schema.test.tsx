import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Schema, SchemaFrame, SchemaLayer, SchemaVoice, schema } from './organisms/Schema';
import { StepOnContext, StepsContext, useStepOn, useSteps } from './organisms/Steps/StepsContext';

function Probe() {
  const { current, total, guided } = useSteps();
  return <i data-current={String(current)} data-total={total} data-guided={String(guided)} data-on={String(useStepOn())} />;
}

const inSteps = (current: number, node: ReactNode, guided = true) => (
  <StepsContext.Provider value={{ current, total: 3, guided }}>{node}</StepsContext.Provider>
);

describe('schema drawings and step context', () => {
  it('outside any Steps the step state is current Infinity, total 0, not guided, and a step is on', () => {
    const html = renderToString(<Probe />);
    expect(html).toContain('data-current="Infinity"');
    expect(html).toContain('data-total="0"');
    expect(html).toContain('data-guided="false"');
    expect(html).toContain('data-on="true"');
    const off = renderToString(
      <StepOnContext.Provider value={false}>
        <Probe />
      </StepOnContext.Provider>,
    );
    expect(off).toContain('data-on="false"');
  });

  it('schema maps every drawing name to a class name string', () => {
    expect(Object.keys(schema).length).toBeGreaterThan(0);
    for (const [name, cls] of Object.entries(schema)) {
      expect(typeof cls, name).toBe('string');
      expect(cls, name).not.toBe('');
    }
  });

  it('Schema is an svg image labelled by its title, and by its description when given', () => {
    const plain = renderToString(<Schema viewBox="0 0 10 10" title="T">{null}</Schema>);
    expect(plain).toMatch(/^<svg[^>]*role="img"/);
    expect(plain).toContain('viewBox="0 0 10 10"');
    const t = /<title id="([^"]+)">T<\/title>/.exec(plain)?.[1];
    expect(t).toBeTruthy();
    expect(plain).toContain(`aria-labelledby="${t}"`);
    expect(plain).not.toContain('<desc');

    const described = renderToString(<Schema viewBox="0 0 10 10" title="T" description="D">{null}</Schema>);
    const t2 = /<title id="([^"]+)">/.exec(described)?.[1];
    const d2 = /<desc id="([^"]+)">D<\/desc>/.exec(described)?.[1];
    expect(t2 && d2).toBeTruthy();
    expect(described).toContain(`aria-labelledby="${t2} ${d2}"`);
  });

  it('Schema carries data-current only when guided and the current step is finite', () => {
    expect(renderToString(<Schema viewBox="0 0 1 1" title="T">{null}</Schema>)).not.toContain('data-current');
    expect(renderToString(<Schema viewBox="0 0 1 1" title="T" guided>{null}</Schema>)).not.toContain('data-current');
    expect(renderToString(inSteps(2, <Schema viewBox="0 0 1 1" title="T">{null}</Schema>))).toContain('data-current="2"');
    expect(renderToString(inSteps(1, <Schema viewBox="0 0 1 1" title="T">{null}</Schema>, false))).not.toContain('data-current');
    expect(renderToString(inSteps(1, <Schema viewBox="0 0 1 1" title="T" guided>{null}</Schema>, false))).toContain('data-current="1"');
  });

  it('SchemaLayer is a group marked with its step (0 by default) and on once the current step reaches it', () => {
    const outside = renderToString(<SchemaLayer label="L">x</SchemaLayer>);
    expect(outside).toMatch(/^<g[^>]*data-step="0"/);
    expect(outside).toContain('data-label="L"');
    expect(outside).toContain('data-on=""');
    expect(renderToString(inSteps(1, <SchemaLayer step={2}>x</SchemaLayer>))).not.toContain('data-on');
    expect(renderToString(inSteps(2, <SchemaLayer step={2}>x</SchemaLayer>))).toContain('data-on=""');
    expect(renderToString(inSteps(-1, <SchemaLayer>x</SchemaLayer>))).not.toContain('data-on');
  });

  it('SchemaFrame wraps the drawing and adds the caption only when one is given', () => {
    const bare = renderToString(<SchemaFrame>draw</SchemaFrame>);
    expect(bare).toMatch(/^<div[^>]*>draw<\/div>$/);
    const captioned = renderToString(<SchemaFrame caption="Cap">draw</SchemaFrame>);
    expect(captioned).toMatch(/^<div[^>]*>draw<\/div><[a-z]+[^>]*>Cap<\/[a-z]+>$/);
  });

  it('SchemaVoice is a polite live region reading the lit label, the last one past the end, nothing outside Steps', () => {
    const labels = ['a', 'b', 'c'];
    expect(renderToString(<SchemaVoice labels={labels} />)).toMatch(/^<p[^>]*aria-live="polite"[^>]*><\/p>$/);
    expect(renderToString(inSteps(1, <SchemaVoice labels={labels} />))).toMatch(/>b<\/p>$/);
    expect(renderToString(inSteps(7, <SchemaVoice labels={labels} />))).toMatch(/>c<\/p>$/);
  });
});
