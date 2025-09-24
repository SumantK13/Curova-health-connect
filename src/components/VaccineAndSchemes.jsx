import React, { useEffect, useMemo, useState } from 'react'

// Lightweight shadcn/ui-like Card primitives (local fallback)
export function Card({ className = '', children }) {
  return (
    <div className={`rounded-xl border border-gray-200 bg-white shadow ${className}`}>{children}</div>
  )
}

export function CardHeader({ className = '', children }) {
  return (
    <div className={`p-6 pb-2 ${className}`}>{children}</div>
  )
}

export function CardTitle({ className = '', children }) {
  return (
    <h3 className={`text-lg font-semibold leading-none tracking-tight ${className}`}>{children}</h3>
  )
}

export function CardDescription({ className = '', children }) {
  return (
    <p className={`text-sm text-gray-500 ${className}`}>{children}</p>
  )
}

export function CardContent({ className = '', children }) {
  return (
    <div className={`p-6 pt-4 ${className}`}>{children}</div>
  )
}

export function CardFooter({ className = '', children }) {
  return (
    <div className={`p-6 pt-0 ${className}`}>{children}</div>
  )
}

// Component: VaccineAndSchemes
const VaccineAndSchemes = () => {
  const [lucideIcons, setLucideIcons] = useState(null)
  const [iconsLoadError, setIconsLoadError] = useState(false)

  useEffect(() => {
    let isMounted = true
    import('lucide-react')
      .then((mod) => {
        if (isMounted) setLucideIcons(mod)
      })
      .catch(() => {
        if (isMounted) setIconsLoadError(true)
      })
    return () => {
      isMounted = false
    }
  }, [])

  const posts = useMemo(
    () => [
      {
        id: 'essential-childhood-vaccines',
        title: 'Essential Childhood Vaccines',
        date: 'Updated Sep 2025',
        icon: 'Syringe',
        description:
          'BCG, Polio (OPV/IPV), DPT, Measles-Rubella (MR), Hepatitis B, and Covid-19. Follow the national immunization schedule, including booster doses as advised.',
        href: 'https://www.mohfw.gov.in',
      },
      {
        id: 'pulse-polio-campaign',
        title: 'Pulse Polio Campaign',
        date: 'Seasonal Drives',
        icon: 'Baby',
        description:
          'Nationwide immunization drive to eradicate polio. Ensure your child receives OPV drops during National and Sub-National Immunization Days.',
        href: 'https://www.nhp.gov.in/KAP/pulse-polio-programme_mtl',
      },
      {
        id: 'ayushman-bharat',
        title: 'Ayushman Bharat – PMJAY',
        date: 'Govt Scheme',
        icon: 'Hospital',
        description:
          'Free health insurance cover up to ₹5 lakh per family per year for secondary and tertiary care hospitalization under PM-JAY.',
        href: 'https://pmjay.gov.in',
      },
      {
        id: 'janani-suraksha-yojana',
        title: 'Janani Suraksha Yojana',
        date: 'Maternal Health',
        icon: 'Stethoscope',
        description:
          'A safe motherhood intervention under NHM to reduce maternal and neonatal mortality by promoting institutional delivery among poor pregnant women.',
        href: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
      },
      {
        id: 'rbsk',
        title: 'RBSK: Child Health Screening',
        date: 'NHM Initiative',
        icon: 'UserSquare',
        description:
          'Rashtriya Bal Swasthya Karyakram screens children at schools/anganwadis for early detection of birth defects, deficiencies, diseases, and developmental delays.',
        href: 'https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=1191&lid=609',
      },
      {
        id: 'covid-vaccination-cowin',
        title: 'Covid-19 Vaccination (CoWIN)',
        date: 'Ongoing',
        icon: 'Syringe',
        description:
          'Find vaccination centers, slots, and certificate download on the national CoWIN portal. Keep boosters up to date as advised.',
        href: 'https://www.cowin.gov.in',
      },
    ],
    []
  )

  const renderIcon = (iconName) => {
    if (lucideIcons && lucideIcons[iconName]) {
      const IconComp = lucideIcons[iconName]
      return <IconComp className="h-6 w-6 text-primary-600" aria-hidden="true" />
    }
    if (iconsLoadError) {
      const fallbackMap = {
        Syringe: '💉',
        Hospital: '🏥',
        Baby: '👶',
        Users: '👥',
        UserSquare: '🧒',
        Shield: '🛡️',
        Stethoscope: '🩺',
      }
      return (
        <span className="text-xl" aria-hidden="true">
          {fallbackMap[iconName] || 'ℹ️'}
        </span>
      )
    }
    return <div className="h-6 w-6 rounded-full bg-gray-200" aria-hidden="true" />
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-teal-50 p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Upcoming Vaccines & Health Schemes
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-600">
                Stay up to date on immunization schedules, national campaigns, and key government health benefits
                for families.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-200">Vaccines</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-teal-700 ring-1 ring-teal-200">Schemes</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200">Campaigns</span>
            </div>
          </div>
        </div>
      </header>

      {/* Featured highlight */}
      <div className="mb-8">
        <Card className="transition hover:shadow-xl">
          <CardHeader className="pb-0">
            <div className="mb-3 inline-flex items-center gap-2">
              {renderIcon('Syringe')}
              <span className="text-xs font-medium text-gray-500">National Immunization</span>
            </div>
            <CardTitle className="text-xl">Follow the Universal Immunization Programme (UIP)</CardTitle>
            <CardDescription className="mt-2">
              Newborns to adolescents should follow the UIP schedule for BCG, OPV/IPV, DPT, MR, HepB and Covid-19,
              including recommended booster doses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://www.mohfw.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                View Schedule
                <span aria-hidden>→</span>
              </a>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span className="rounded-md bg-gray-100 px-2 py-1">BCG</span>
                <span className="rounded-md bg-gray-100 px-2 py-1">OPV/IPV</span>
                <span className="rounded-md bg-gray-100 px-2 py-1">DPT</span>
                <span className="rounded-md bg-gray-100 px-2 py-1">MR</span>
                <span className="rounded-md bg-gray-100 px-2 py-1">HepB</span>
                <span className="rounded-md bg-gray-100 px-2 py-1">Covid-19</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 xl:grid-cols-4">
        {/* Main cards grid */}
        <section className="lg:col-span-2 xl:col-span-3">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
            {posts.map((post) => (
              <Card key={post.id} className="h-full flex flex-col justify-between transition hover:shadow-xl">
                <CardHeader>
                  <div className="mb-3 inline-flex items-center gap-2">
                    {renderIcon(post.icon)}
                    <span className="text-xs font-medium text-gray-500">{post.date}</span>
                  </div>
                  <CardTitle>{post.title}</CardTitle>
                  <CardDescription className="mt-2">{post.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <div className="flex items-center justify-between">
                    <a
                      href={post.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      Learn More
                      <span aria-hidden>→</span>
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Sidebar quick links */}
        <aside className="lg:col-span-1 xl:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <div className="mb-3 inline-flex items-center gap-2">
                {renderIcon('Shield')}
                <span className="text-xs font-medium text-gray-500">Official Resources</span>
              </div>
              <CardTitle>Quick Links</CardTitle>
              <CardDescription>Trusted portals for schemes and campaigns.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li>
                  <a href="https://pmjay.gov.in" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 hover:bg-gray-50">
                    <span className="inline-flex items-center gap-2">
                      {renderIcon('Hospital')}<span>Ayushman Bharat (PM-JAY)</span>
                    </span>
                    <span className="text-gray-400 group-hover:text-gray-600" aria-hidden>↗</span>
                  </a>
                </li>
                <li>
                  <a href="https://nhm.gov.in" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 hover:bg-gray-50">
                    <span className="inline-flex items-center gap-2">
                      {renderIcon('Stethoscope')}<span>National Health Mission</span>
                    </span>
                    <span className="text-gray-400 group-hover:text-gray-600" aria-hidden>↗</span>
                  </a>
                </li>
                <li>
                  <a href="https://www.cowin.gov.in" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 hover:bg-gray-50">
                    <span className="inline-flex items-center gap-2">
                      {renderIcon('Syringe')}<span>CoWIN: Covid Vaccination</span>
                    </span>
                    <span className="text-gray-400 group-hover:text-gray-600" aria-hidden>↗</span>
                  </a>
                </li>
                <li>
                  <a href="https://www.mohfw.gov.in" target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 hover:bg-gray-50">
                    <span className="inline-flex items-center gap-2">
                      {renderIcon('Syringe')}<span>MoHFW Immunization</span>
                    </span>
                    <span className="text-gray-400 group-hover:text-gray-600" aria-hidden>↗</span>
                  </a>
                </li>
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Bottom CTA banner */}
      <div className="mt-10">
        <Card className="bg-gray-50">
          <CardContent className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Need help checking eligibility?</h3>
              <p className="mt-1 text-sm text-gray-600">Visit official portals to verify benefits and the nearest empanelled facilities.</p>
            </div>
            <div className="flex gap-3">
              <a
                href="https://pmjay.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Check PM-JAY
                <span aria-hidden>→</span>
              </a>
              <a
                href="https://nhm.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Explore NHM
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default VaccineAndSchemes


