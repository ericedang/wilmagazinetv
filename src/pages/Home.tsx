import React from 'react';
import PageBuilder from '../components/sections/PageBuilder';
import { 
  Hero, 
  FeaturedMagazine, 
  TVSection, 
  ArticlesGrid, 
  PortraitOfMonth, 
  EventsSection, 
  ContactSection
} from '../components/home/HomeSections';

import { PartnersSection } from '../components/Partners';

export default function Home() {
  const nativeSections = [
    { id: 'hero', orderIndex: 0, component: <Hero /> },
    { id: 'magazine', orderIndex: 10, component: <FeaturedMagazine /> },
    { id: 'tv', orderIndex: 20, component: <TVSection /> },
    { id: 'articles', orderIndex: 30, component: <ArticlesGrid /> },
    { id: 'portrait', orderIndex: 40, component: <PortraitOfMonth /> },
    { id: 'events', orderIndex: 50, component: <EventsSection /> },
    { id: 'contact', orderIndex: 70, component: <ContactSection /> },
    { id: 'partenaires', orderIndex: 80, component: <PartnersSection /> },
  ];

  return (
    <div className="overflow-hidden">
      <PageBuilder pageSlug="accueil" nativeSections={nativeSections} />
    </div>
  );
}
