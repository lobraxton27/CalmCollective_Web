'use client'

import Image from 'next/image'
import type { PublicGalleryPhoto } from '@/lib/gallery'
import type { Page } from '../types'

export default function WelcomePage({ setPage, galleryPhotos }: {
  setPage: (p: Page) => void
  galleryPhotos: PublicGalleryPhoto[]
}) {
  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      {/* hero */}
      <div className="grid md:grid-cols-2 gap-8 items-start mb-14">
        {/* left col */}
        <div className="flex flex-col gap-6">
          <h1 className="hero-serif">
            Interested in The<br />Calm Collective?
          </h1>
          <div className="overflow-hidden" style={{ borderRadius: '1rem' }}>
            <Image
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=700&h=440&fit=crop&auto=format"
              alt="Serene mountain lake surrounded by green forest"
              className="h-[280px] w-full object-cover"
              width={700}
              height={440}
              priority
            />
          </div>
        </div>

        {/* right col */}
        <div className="flex flex-col gap-6">
          <div className="overflow-hidden" style={{ borderRadius: '1rem' }}>
            <Image
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=700&h=420&fit=crop&auto=format"
              alt="College student taking a moment to reflect"
              className="h-[260px] w-full object-cover"
              width={700}
              height={420}
            />
          </div>
          <p className="text-base leading-relaxed" style={{ color: '#3D3939' }}>
            The Calm Collective is Southern University's student-led mental health organization.
            We provide peer support, professional resources, and a welcoming community for every
            student navigating the pressures of college life — regardless of major, year, or background.
            Our doors are open to all currently enrolled SU students, free of charge.
          </p>
          <div className="flex gap-3 flex-wrap">
            <button onClick={() => setPage('login')} className="btn-blue">Log In</button>
            <button onClick={() => setPage('signup')} className="btn-outline">Join Us</button>
          </div>
        </div>
      </div>

      {/* photo gallery */}
      <div>
        <h2 className="page-title mb-6" style={{ fontSize: '1.6rem' }}>Our Community</h2>
        {/* masonry-style 3-column grid */}
        <div style={{ columns: '3', columnGap: '1rem' }} className="hidden md:block">
          {galleryPhotos.map(p => (
            <div key={p.id} className="overflow-hidden mb-4 break-inside-avoid"
              style={{ borderRadius: '1rem', display: 'block' }}>
              <Image
                src={p.url}
                alt={p.alt}
                width={p.width}
                height={p.height}
                className={`w-full object-cover block hover:scale-105 transition-transform duration-500 ${p.tall ? 'h-80' : 'h-[210px]'}`}
              />
            </div>
          ))}
          {galleryPhotos.length === 0 && (
            <div className="card-white p-6 text-center font-bold">Community photos are coming soon.</div>
          )}
        </div>

        {/* mobile: 2-col simple grid */}
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {galleryPhotos.map(p => (
            <div key={p.id} className="overflow-hidden" style={{ borderRadius: '0.75rem' }}>
              <Image
                src={p.url}
                alt={p.alt}
                width={p.width}
                height={p.height}
                className="h-[150px] w-full object-cover"
              />
            </div>
          ))}
          {galleryPhotos.length === 0 && (
            <div className="card-white col-span-2 p-6 text-center font-bold">Community photos are coming soon.</div>
          )}
        </div>
      </div>
    </main>
  )
}
