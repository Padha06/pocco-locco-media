import React, { useEffect } from 'react';
import { ArrowDown, ArrowRight, BarChart3, Check, ClipboardList, Crown, Mail, Megaphone, Send, Sparkles, Star, Target } from 'lucide-react';
import ContactAndCta from '../components/ContactAndCta';
import './JobsPage.css';

const CAREERS_EMAIL = 'Info@Poccolocco.media';
const ROLE = 'Campaign Management Intern';
const APPLY = `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(`Application: ${ROLE}`)}`;
const responsibilities = [
  'Help plan, set up and coordinate CPL / CPA campaigns.',
  'Keep campaign details and daily updates organised.',
  'Review performance reports and flag useful insights.',
  'Support communication with the campaign team.',
];

export default function JobsPage() {
  useEffect(() => { document.title = 'Careers & Openings | Pocco Locco Media'; }, []);
  return <>
    <div className="jobs-page">
      <div className="jobs-container">
        <section className="jobs-hero" aria-labelledby="jobs-title">
          <div className="jobs-hero-copy">
            <span className="jobs-eyebrow"><span /> CAREERS AT POCCO LOCCO</span>
            <h1 id="jobs-title">BIG IDEAS.<br /><span>GREAT WORK.</span><br />YOUR NEXT MOVE.</h1>
            <p>Bring your curiosity. Build your skills. Help us turn ambitious campaign ideas into real results.</p>
            <div className="jobs-hero-actions"><a className="jobs-button jobs-button-dark" href="#open-roles">Explore the opening <ArrowDown aria-hidden="true" /></a><span className="jobs-role-count">01 open role <Sparkles aria-hidden="true" /></span></div>
          </div>
          <div className="jobs-hero-visual">
            <div className="jobs-pink-splash" aria-hidden="true" />
            <Crown className="jobs-crown" aria-hidden="true" />
            <img src="/assets/about-laptop-hd.webp" alt="Pocco Locco mascot working on a laptop with the team's playful characters" width="850" height="723" fetchPriority="high" decoding="async" />
            <span className="jobs-art-note">Learn. Create.<br /><strong>Go Locco.</strong></span>
            <Star className="jobs-hero-star" aria-hidden="true" />
          </div>
        </section>
        <div className="jobs-ribbon" aria-label="What you'll work with"><span><Megaphone aria-hidden="true" /> PERFORMANCE MARKETING</span><Star aria-hidden="true" /><span>FRESH THINKING</span><Star aria-hidden="true" /><span>REAL CAMPAIGNS</span><Star aria-hidden="true" /><span>BIG ENERGY</span></div>
        <section id="open-roles" className="jobs-openings" aria-labelledby="jobs-openings-title">
          <div className="jobs-section-heading"><div><span className="jobs-kicker">FIND YOUR PLACE</span><h2 id="jobs-openings-title">SMALL TEAM.<br /><span>BIG POSSIBILITIES.</span></h2></div><p>Start with a role where curiosity meets real campaign work.</p></div>
          <div className="jobs-role-layout">
            <article className="jobs-role-card">
              <div className="jobs-card-top"><span className="jobs-open-badge">WE'RE HIRING</span><span className="jobs-type">INTERNSHIP</span><Megaphone aria-hidden="true" /></div>
              <h3>Campaign<br /><span>Management Intern</span></h3>
              <p className="jobs-role-summary">Help turn a campaign brief into a live campaign. Work with the Pocco Locco team on campaign setup, day-to-day coordination and performance reporting.</p>
              <div className="jobs-skill-tags"><span>CPL / CPA campaigns</span><span>Coordination</span><span>Reporting</span></div>
              <div className="jobs-responsibilities"><h4>What you'll work on</h4><ul>{responsibilities.map(text => <li key={text}><span><Check aria-hidden="true" /></span>{text}</li>)}</ul></div>
              <div className="jobs-card-apply"><a href={APPLY} className="jobs-button jobs-button-pink">Apply for this internship <ArrowRight aria-hidden="true" /></a><span>Email your CV to <a href={APPLY}>{CAREERS_EMAIL}</a></span></div>
            </article>
            <aside className="jobs-role-aside" aria-label="About the opportunity">
              <div className="jobs-learning-card"><span className="jobs-icon-tile"><BarChart3 aria-hidden="true" /></span><span className="jobs-kicker">LEARN BY DOING</span><h3>From ideas<br />to <span>impact.</span></h3><p>Get involved in campaign setup, follow the numbers, and see how the details come together.</p><div className="jobs-mini-skills"><span><ClipboardList aria-hidden="true" /> Set it up</span><span><BarChart3 aria-hidden="true" /> Track it</span><span><Target aria-hidden="true" /> Make it count</span></div></div>
              <div className="jobs-curiosity-card"><Sparkles aria-hidden="true" /><h3>Bring your curiosity.</h3><p>Interested in performance marketing? Tell us what you enjoy working on and share any relevant coursework or projects with your CV.</p></div>
            </aside>
          </div>
        </section>
        <section className="jobs-apply-guide" aria-labelledby="jobs-guide-title">
          <div className="jobs-guide-heading"><h2 id="jobs-guide-title">YOUR NEXT CHAPTER<br /><span>STARTS WITH HELLO.</span></h2><a href={APPLY}>Let's talk <ArrowRight aria-hidden="true" /></a></div>
          <ol>{[[Mail, 'Send your CV', `Email your application to ${CAREERS_EMAIL}.`], [Sparkles, 'Show us your spark', 'Tell us what interests you and share relevant coursework or projects.'], [Send, 'Start the conversation', 'Include Campaign Management Intern in your email subject.']].map(([Icon, title, text], index) => <li key={title}><span className="jobs-step-number">0{index + 1}</span><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </section>
      </div>
    </div>
    <ContactAndCta />
  </>;
}
