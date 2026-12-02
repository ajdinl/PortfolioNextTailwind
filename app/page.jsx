import Nav from '@components/Nav'
import Hero from '@components/Hero'
import Build from '@components/Build'
import Journey from '@components/Journey'
import Work from '@components/Work'
import Experience from '@components/Experience'
import Skills from '@components/Skills'
import About from '@components/About'
import Contact from '@components/Contact'
import Footer from '@components/Footer'
import Spotlight from '@components/Spotlight'
import Motion from '@components/Motion'
import db from '@/db.json'

const buildScript = "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-build','')"

export default function Page() {
  const { info, about, principles, interests, languages, highlights, path, skills, projects, sideProjects, career } = db

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: info.fullName,
    jobTitle: info.title,
    url: info.website,
    email: `mailto:${info.email}`,
    address: { '@type': 'PostalAddress', addressCountry: 'BA' },
    worksFor: { '@type': 'Organization', name: info.current.employer },
    sameAs: [info.linkedin, info.github],
    knowsAbout: skills.flatMap((group) => group.items),
    knowsLanguage: languages.map((language) => language.name),
  }

  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <a href='#main' className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper'>
        Skip to content
      </a>
      {/* Arms the scroll-built hero before first paint, skipped when the visitor prefers reduced motion. */}
      <script dangerouslySetInnerHTML={{ __html: buildScript }} />
      <Nav info={info} />
      <main id='main' className='flex flex-col'>
        <Build info={info}>
          <Hero info={info} highlights={highlights} />
        </Build>
        <Journey path={path} />
        <Work projects={projects} sideProjects={sideProjects} />
        <Experience career={career} />
        <Skills skills={skills} />
        <About about={about} principles={principles} interests={interests} languages={languages} />
        <Contact info={info} />
      </main>
      <Footer info={info} />
      <Spotlight />
      <Motion />
    </>
  )
}
