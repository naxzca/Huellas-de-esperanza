'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Pet } from '@/lib/types';

export default function AdoptionForm(){
  const searchParams=useSearchParams();
  const [pets,setPets]=useState<Pet[]>([]);
  const [selectedPetId,setSelectedPetId]=useState(()=>searchParams.get('petId')||'');
  const [message,setMessage]=useState('');
  const [error,setError]=useState(false);
  const [busy,setBusy]=useState(false);

  useEffect(()=>{fetch('/api/pets').then((response)=>response.json()).then((result)=>setPets(result.data||[]))},[]);

  async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);try{const response=await fetch('/api/adoptions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))});const data=await response.json();if(!response.ok)throw Error(data.message);setMessage('¡Solicitud guardada! Abriendo WhatsApp...');setError(false);window.open(data.whatsappUrl,'_blank','noopener')}catch(requestError){setMessage(requestError instanceof Error?requestError.message:'Ocurrió un error');setError(true)}finally{setBusy(false)}}

  return <form className="panel form-grid" onSubmit={submit}><div className="field full"><label>Mascota elegida *</label><select name="petId" value={selectedPetId} onChange={(event)=>setSelectedPetId(event.target.value)} required><option value="">Selecciona una mascota</option>{pets.map((pet)=><option key={pet.id} value={pet.id}>{pet.name} — {pet.species}, {pet.approximate_age}</option>)}</select></div><div className="field"><label>Nombre completo *</label><input name="fullName" required/></div><div className="field"><label>Teléfono *</label><input name="phone" type="tel" required/></div><div className="field"><label>Correo *</label><input name="email" type="email" required/></div><div className="field"><label>Ciudad *</label><input name="city" required/></div><div className="field"><label>Ocupación *</label><input name="occupation" required/></div><div className="field"><label>Tipo de vivienda *</label><select name="housingType" required><option value="">Selecciona</option><option>Casa propia</option><option>Casa arrendada</option><option>Apartamento propio</option><option>Apartamento arrendado</option><option>Otro</option></select></div><div className="field full"><label>Experiencia con mascotas *</label><textarea name="petExperience" required/></div><div className="field full"><label>¿Por qué deseas adoptar? *</label><textarea name="adoptionReason" required/></div>{message&&<div className={`message ${error?'error':'success'}`}>{message}</div>}<button className="button full" disabled={busy}>{busy?'Registrando...':'Enviar solicitud por WhatsApp'}</button></form>;
}
