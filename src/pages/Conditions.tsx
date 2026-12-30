import React from 'react';
import BackButton from '../components/BackButton';
import { CONDITIONS } from '../lib/conditions';

export default function Conditions() {
  return (
    <div className="pt-32 pb-20 container-custom min-h-[100dvh]">
      <BackButton className="mb-8" />
      <article className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-serif leading-tight mb-12">Conditions de vente et de remboursement</h1>
        {CONDITIONS.map(([title, ...lines]) => (
          <section key={title} className="mb-10">
            <h2 className="font-serif text-2xl mb-4">{title}</h2>
            {lines.map(l => <p key={l} className="text-gray-700 leading-relaxed mb-3">{l}</p>)}
          </section>
        ))}
      </article>
    </div>
  );
}
