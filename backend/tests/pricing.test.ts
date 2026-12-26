import {describe,it,expect} from 'vitest';
import {totals} from '../src/services/checkout';
describe('server-side totals',()=>{
 it('charges shipping for small orders',()=>expect(totals(500,0)).toEqual({subtotal:500,discount:0,tax:25,shipping:79,total:604}));
 it('waives shipping above threshold',()=>expect(totals(1000,0).total).toBe(1050));
 it('never creates a negative taxable subtotal',()=>expect(totals(100,150).total).toBe(79));
});
