import { Activity, ArrowRight, Heart, HeartHandshake, ShieldCheck, UsersRound } from 'lucide-react'
import { usePageTitle } from '../utils/pageTitle'

export default function About() {
  usePageTitle('About CarePoint')
  return (
    <div className="content-page about-page">
      <section className="about-intro" aria-labelledby="about-title">
        <div className="about-intro-copy">
          <span className="about-eyebrow"><Heart aria-hidden="true" /> About CarePoint</span>
          <h1 id="about-title">Making <em>local care</em> easier to explore</h1>
          <p>
            CarePoint is a trusted platform to discover nearby healthcare
            services, connect with professionals, and get the care you need —
            all in one place.
          </p>
        </div>
        <div className="about-banner-wrap">
          <img
            className="about-banner-image"
            src="/images/about-carepoint-banner.webp"
            alt="A doctor talking with an older couple during a consultation"
          />
        </div>
      </section>

      <section className="about-main" aria-labelledby="about-main-heading">
        <div className="about-brand-card" aria-label="CarePoint: Care. Find. Live Better.">
          <span className="about-brand-mark"><Activity aria-hidden="true" /></span>
          <div className="about-brand-copy">
            <strong>Care<span>Point</span></strong>
            <small>Care. Find. Live Better.</small>
            <i aria-hidden="true" />
          </div>
        </div>
        <div className="about-main-copy">
          <h2 id="about-main-heading">Better access starts with clear information.</h2>
          <p>
            We help you find trusted doctors, nearby hospitals and pharmacies,
            and essential healthcare services, making your healthcare journey
            simpler, faster and more reliable.
          </p>
          <p className="about-disclaimer">
            CarePoint is a healthcare discovery platform. Listings and
            workflows may be illustrative and should not replace professional
            medical or clinical services.
          </p>
        </div>
      </section>

      <div className="about-values" aria-label="CarePoint values">
        <article className="about-value-card">
          <ShieldCheck aria-hidden="true" />
          <div>
            <h3>Be transparent</h3>
            <p>Get verified information you can trust.</p>
          </div>
          <ArrowRight className="about-value-arrow" aria-hidden="true" />
        </article>
        <article className="about-value-card">
          <UsersRound aria-hidden="true" />
          <div>
            <h3>Designed for everyone</h3>
            <p>Healthcare for individuals and families.</p>
          </div>
          <ArrowRight className="about-value-arrow" aria-hidden="true" />
        </article>
        <article className="about-value-card">
          <HeartHandshake aria-hidden="true" />
          <div>
            <h3>Keep people in control</h3>
            <p>Take charge of your health journey.</p>
          </div>
          <ArrowRight className="about-value-arrow" aria-hidden="true" />
        </article>
      </div>
    </div>
  )
}
