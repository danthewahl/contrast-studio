import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeHex,luminance,contrastRatio,levels,displayRatio} from '../dist/contrast.mjs';

test('normalizes case, whitespace, optional hash, and shorthand',()=>{
  assert.equal(normalizeHex(' aB3 '),'#AABB33');
  assert.equal(normalizeHex('#fadE98'),'#FADE98');
});
test('rejects alpha, malformed digits, CSS expressions, and non-strings',()=>{
  for(const invalid of ['#1234','#00000000','12345','##123','red','var(--x)','',null,123])
    assert.equal(normalizeHex(invalid),null);
  assert.throws(()=>luminance('pink'),TypeError);
});
test('WCAG primaries and sRGB transfer function',()=>{
  assert.equal(luminance('#f00'),0.2126);
  assert.equal(luminance('#0f0'),0.7152);
  assert.equal(luminance('#00f'),0.0722);
  assert.ok(Math.abs(luminance('#0a0a0a')-0.003035269835488375) < 1e-10);
  assert.ok(Math.abs(luminance('#0b0b0b')-0.003346535763899161) < 1e-10);
});
test('ratio extremes, symmetry, and known cutoff pair',()=>{
  assert.equal(contrastRatio('000','fff'),21);
  assert.equal(contrastRatio('147','147'),1);
  assert.equal(contrastRatio('777','FFF'),contrastRatio('FFF','777'));
  assert.ok(contrastRatio('777','fff') < 4.5 && contrastRatio('767676','fff') >= 4.5);
});
test('classification includes exact thresholds and never rounds up to a pass',()=>{
  assert.deepEqual(levels(3),{aaNormal:false,aaLarge:true,aaaNormal:false,aaaLarge:false});
  assert.deepEqual(levels(4.5),{aaNormal:true,aaLarge:true,aaaNormal:false,aaaLarge:true});
  assert.deepEqual(levels(7),{aaNormal:true,aaLarge:true,aaaNormal:true,aaaLarge:true});
  assert.equal(levels(4.499).aaNormal,false);
  assert.equal(displayRatio(4.499),'4.49:1');
});
