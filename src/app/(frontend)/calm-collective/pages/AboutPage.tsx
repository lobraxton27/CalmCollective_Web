import Image from 'next/image'

export default function AboutPage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="page-title mb-10">About Us</h1>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        {/* quotes */}
        <div className="flex flex-col gap-8">
          <p className="quote-serif">
            "The Calm Collective was founded in 2022 by a group of Southern University students
            who recognized a gap in accessible mental health support on campus. We believe that
            every student deserves a safe space to process, grow, and heal — and that peer
            connection is one of the most powerful tools available."
          </p>
          <p className="quote-serif">
            "Our mission is to reduce the stigma surrounding mental health in the college
            community by fostering open dialogue, skill-building workshops, and genuine human
            connection. We are students supporting students — with compassion, confidentiality,
            and care at the center of everything we do."
          </p>
        </div>

        {/* photo */}
        <div>
          <div className="overflow-hidden" style={{ borderRadius: '1.25rem' }}>
            <Image
              src="https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=700&h=520&fit=crop&auto=format"
              alt="Peer support session — two people connecting in a calm setting"
              width={700}
              height={520}
              className="h-[380px] w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* footer contact bar */}
      <div className="mt-14 card-white px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-bold text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>
          The Calm Collective
        </span>
        <div className="flex flex-col sm:flex-row gap-6 text-sm font-semibold" style={{ color: '#3D3939' }}>
          <span>📞 123‑456‑7890</span>
          <span>✉️ Calmcollective@email.com</span>
        </div>
      </div>
    </main>
  )
}
