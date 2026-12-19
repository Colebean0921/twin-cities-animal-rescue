"use strict";
// Only the selected interest key is stored, never personal contact details.
const STORAGE_KEY = "rescueSelectedInterest";
const opportunities = [
  {id:"volunteer", title:"Volunteer", detail:"Help at events, with outreach, or with approved animal-care tasks."},
  {id:"foster", title:"Foster", detail:"Offer a temporary home while an animal waits for its next step."},
  {id:"adoption", title:"Adoption information", detail:"Ask about available animals, applications, and meet-and-greets."}
];
const validationRules = {
  name: {message:"Please enter your name (at least 2 characters)."},
  email: {message:"Please enter a valid email address."},
  availability: {message:"Please choose your availability."},
  message: {message:"Please write a message of at least 10 characters."},
  interest: {message:"Please choose volunteer, foster, or adoption information."}
};
function getStoredInterest(){try{return localStorage.getItem(STORAGE_KEY);}catch(error){return null;}}
function storeInterest(id){try{localStorage.setItem(STORAGE_KEY,id);}catch(error){/* Storage may be disabled. */}}
function clearStoredInterest(){try{localStorage.removeItem(STORAGE_KEY);}catch(error){/* Storage may be disabled. */}}
function chooseInterest(id,remember=true){
  const choice=opportunities.find(item=>item.id===id);
  if(!choice)return;
  document.querySelectorAll("[data-interest]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.interest===id)));
  document.getElementById("interest-result").textContent=choice.title+": "+choice.detail+" Your choice is "+(remember?"saved on this device.":"restored from your last visit.");
  const radio=document.querySelector('input[name="interest"][value="'+id+'"]');if(radio)radio.checked=true;
  if(remember)storeInterest(id);
  showError("interest","");
}
function initializeInterestFeature(){
  const area=document.getElementById("interest-options");if(!area)return;
  opportunities.forEach(item=>{const button=document.createElement("button");button.type="button";button.textContent=item.title;button.dataset.interest=item.id;button.setAttribute("aria-pressed","false");button.addEventListener("click",()=>chooseInterest(item.id));area.appendChild(button);});
  const saved=getStoredInterest();if(opportunities.some(item=>item.id===saved))chooseInterest(saved,false);
  document.getElementById("clear-interest").addEventListener("click",()=>{clearStoredInterest();document.querySelectorAll("[data-interest]").forEach(button=>button.setAttribute("aria-pressed","false"));document.querySelectorAll('input[name="interest"]').forEach(radio=>radio.checked=false);document.getElementById("interest-result").textContent="Selection cleared. Choose an opportunity to learn more.";});
}
function showError(field,message){const error=document.getElementById(field+"-error");if(error)error.textContent=message;const input=document.getElementById(field);if(input)input.setAttribute("aria-invalid",String(Boolean(message)));}
function validateField(field,form){
  const value=field==="interest"?(form.querySelector('input[name="interest"]:checked')?.value||""):(document.getElementById(field).value.trim());
  let valid=true;
  if(field==="name")valid=value.length>=2;
  if(field==="email")valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if(field==="availability"||field==="interest")valid=Boolean(value);
  if(field==="message")valid=value.length>=10;
  showError(field,valid?"":validationRules[field].message);
  return valid;
}
function initializeFormValidation(){
  const form=document.getElementById("interest-form");if(!form)return;
  const fields=["name","email","interest","availability","message"];
  form.addEventListener("submit",event=>{event.preventDefault();const results=fields.map(field=>validateField(field,form));const status=document.getElementById("form-status");if(results.every(Boolean)){status.textContent="Your information passes the checks. This demonstration does not send your inquiry.";}else{status.textContent="Please correct the highlighted fields above.";}});
  fields.forEach(field=>{const nodes=field==="interest"?form.querySelectorAll('input[name="interest"]'):[document.getElementById(field)];nodes.forEach(node=>{node.addEventListener(field==="interest"||field==="availability"?"change":"input",()=>validateField(field,form));});});
}
document.addEventListener("DOMContentLoaded",()=>{initializeInterestFeature();initializeFormValidation();});
