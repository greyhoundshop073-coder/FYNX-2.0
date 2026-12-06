import { canExecuteConsequentialAiAction, isBalanced, reserveInventory, SyntheticWebhookRegistry, uniqueDelivery } from '../src/invariants';

describe('security and data-integrity invariants',()=>{
 it('rejects duplicate and invalidly signed webhook events',()=>{
  const registry=new SyntheticWebhookRegistry();
  expect(registry.accept('evt-1',true)).toBe('accepted');
  expect(registry.accept('evt-1',true)).toBe('duplicate');
  expect(()=>registry.accept('evt-2',false)).toThrow('Invalid webhook signature');
 });
 it('prevents overselling the final inventory unit',()=>{
  expect(reserveInventory(1,1)).toBe(0);
  expect(()=>reserveInventory(0,1)).toThrow('Insufficient inventory');
  expect(()=>reserveInventory(1,2)).toThrow('Insufficient inventory');
 });
 it('requires authenticated scope and explicit AI confirmation',()=>{
  expect(canExecuteConsequentialAiAction({authenticated:true,authorizedForScope:true,explicitlyConfirmed:true})).toBe(true);
  expect(canExecuteConsequentialAiAction({authenticated:true,authorizedForScope:true,explicitlyConfirmed:false})).toBe(false);
  expect(canExecuteConsequentialAiAction({authenticated:false,authorizedForScope:true,explicitlyConfirmed:true})).toBe(false);
  expect(canExecuteConsequentialAiAction({authenticated:true,authorizedForScope:false,explicitlyConfirmed:true})).toBe(false);
 });
 it('requires balanced, non-negative finite ledger entries',()=>{
  expect(isBalanced([{debit:100,credit:0,status:'posted'},{debit:0,credit:100,status:'posted'}])).toBe(true);
  expect(isBalanced([{debit:100,credit:0,status:'posted'},{debit:0,credit:99,status:'posted'}])).toBe(false);
  expect(isBalanced([{debit:-1,credit:0,status:'posted'}])).toBe(false);
 });
 it('deduplicates message delivery using an idempotency key',()=>{
  const seen=new Set<string>();
  expect(uniqueDelivery(seen,'message-1',{body:'synthetic'})).toEqual({body:'synthetic'});
  expect(uniqueDelivery(seen,'message-1',{body:'synthetic'})).toBeNull();
 });
});
