export type JournalEntry={debit:number;credit:number;status:'pending'|'posted'};
export function isBalanced(entries:JournalEntry[]):boolean{
 if(entries.length===0)return false;
 const debits=entries.reduce((sum,e)=>sum+e.debit,0);
 const credits=entries.reduce((sum,e)=>sum+e.credit,0);
 return entries.every(e=>e.debit>=0&&e.credit>=0&&Number.isFinite(e.debit)&&Number.isFinite(e.credit))&&Math.abs(debits-credits)<0.000001;
}
export class SyntheticWebhookRegistry{
 private readonly processed=new Set<string>();
 accept(eventId:string,signatureValid:boolean):'accepted'|'duplicate'{
  if(!signatureValid)throw new Error('Invalid webhook signature');
  if(this.processed.has(eventId))return 'duplicate';
  this.processed.add(eventId);return 'accepted';
 }
}
export function reserveInventory(stock:number,quantity:number):number{
 if(!Number.isInteger(stock)||!Number.isInteger(quantity)||quantity<1||stock<quantity)throw new Error('Insufficient inventory');
 return stock-quantity;
}
export function canExecuteConsequentialAiAction(input:{authenticated:boolean;authorizedForScope:boolean;explicitlyConfirmed:boolean}):boolean{
 return input.authenticated&&input.authorizedForScope&&input.explicitlyConfirmed;
}
export function uniqueDelivery<T>(seen:Set<string>,idempotencyKey:string,payload:T):T|null{
 if(seen.has(idempotencyKey))return null;
 seen.add(idempotencyKey);return payload;
}
