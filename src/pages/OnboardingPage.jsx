import React, { useEffect, useState } from 'react';
import { ArrowRight, UserRound, Mail, Link, Globe, Users, Tags, Megaphone, Layers, Gift, Code, Building2, ChartColumnIncreasing, Trophy, ClipboardCheck, Rocket, ShieldCheck, Coins, Zap, Target, Pencil, ChevronDown } from 'lucide-react';
import './OnboardingPage.css';

const regions = ['Europe', 'North America', 'Latin America', 'Asia Pacific', 'Middle East & Africa', 'Other'];
const verticals = ['Automotive', 'Finance', 'Travel', 'Gaming', 'Nutra', 'E-commerce', 'Education', 'Insurance', 'Other'];
const channels = ['Display', 'Native', 'Social', 'Search', 'Email', 'Push', 'In-app', 'Other'];
const models = ['Owned & operated', 'Affiliate network', 'Media buying', 'Influencer / creator', 'Other'];
const integrations = ['Postback', 'API', 'S2S', 'Pixel', 'Other'];
const metrics = ['CPL', 'CPA', 'CPC', 'CPM', 'CPI', 'CPS'];
const field = (name, label, icon, placeholder, extra = {}) => ({ name, label, icon, placeholder, required: true, ...extra });
const company = [
  field('company', 'What is the name of your Company?', Building2, 'Enter company name'),
  field('website', 'Please enter your company website', Link, 'https://', { type: 'url' }),
  field('email', 'What is your business email?', Mail, 'you@company.com', { type: 'email' }),
  field('region', 'Which region is your company headquarters based in?', Globe, 'Select region', { type: 'select', options: regions }),
];
const countries = field('countries', 'Target countries / regions', Globe, 'e.g. US, UK, MX, IN (comma separated)');
const metricField = field('metrics', 'What metric are you looking for?', null, '', { type: 'checks', options: metrics, wide: true });
const integration = field('integration', 'What type of integration would you like with us?', Code, 'Select integration type', { type: 'select', options: integrations });
const incentive = field('incentives', 'Will you provide any incentive(s)?', Gift, 'e.g. Cashback, Discount, Free Trial, etc.');
const creatives = field('creatives', 'Do you have creatives ready?', null, '', { type: 'radio' });
const historic = field('historic', 'Have you worked with other affiliate / performance networks? (Optional)', Users, 'e.g. Network A, Network B, etc.', { required: false, wide: true });

const configs = {
  advertiser: {
    title: 'Advertiser', subtitle: 'Launch high-performing CPL & CPA campaigns with a global partner.',
    benefits: [[Target, 'Quality Leads'], [Zap, 'Fraud Protection'], [Rocket, 'Faster Go-Live'], [ChartColumnIncreasing, 'Scalable Growth']],
    sections: [
      { title: 'Company Details', description: 'Tell us about your business and brand.', icon: Building2, fields: company },
      { title: 'Campaign Requirements', description: 'Share your campaign goals and needs.', icon: Megaphone, fields: [
        field('verticals', 'What vertical(s) are you looking to promote?', Tags, 'Select verticals (e.g. Automotive, Finance, Travel, Gaming, etc.)', { type: 'multi', options: verticals, wide: true }), metricField, countries,
        field('budget', 'Estimated monthly budget (USD)', Coins, 'Select budget range', { type: 'select', options: ['Under $5,000', '$5,000–$10,000', '$10,000–$25,000', '$25,000–$50,000', '$50,000–$100,000', '$100,000+'] }),
      ] },
      { title: 'Campaign & Integration', description: 'Help us plan a smooth launch and integration.', icon: Code, fields: [{ ...integration, wide: true }, creatives, incentive] },
      { title: 'Additional Information', description: 'Let us know more to get started faster.', icon: ClipboardCheck, fields: [field('requirements', 'Any specific campaign requirements or KPIs? (Optional)', Pencil, 'e.g. lead quality criteria, validation rules, target CPA/CPL, etc.', { type: 'textarea', wide: true, required: false }), historic] },
    ],
    footer: [[Rocket, 'Global Publisher Network'], [ShieldCheck, 'Quality & Fraud Control'], [Zap, 'Quick Campaign Launch'], [ChartColumnIncreasing, 'Performance & Scale']],
  },
  publisher: {
    title: 'Publisher', subtitle: 'Partner with Pocco Locco Media and drive real performance, globally.',
    benefits: [[Zap, 'CPL / CPA & More'], [ChartColumnIncreasing, 'Global Campaigns'], [Coins, 'Timely Payouts'], [Users, 'Dedicated Support']],
    sections: [
      { title: 'Company Details', description: 'Tell us about your company and primary contact.', icon: Building2, fields: [company[0], company[1], { ...company[2], label: 'What is your Mail-Id?' }, company[3], field('contact', 'What is the name of your Pocco Locco contact?', UserRound, 'Enter contact name'), field('teams', 'Can you drop in your teams contact invite?', Users, 'e.g. team@company.com')] },
      { title: 'Traffic & Capabilities', description: 'Help us understand your traffic, expertise and business fit.', icon: ChartColumnIncreasing, fields: [
        { ...countries, label: 'What are the countries you have traffic for?' }, field('verticals', 'What verticals can you work for?', Tags, 'e.g. Automotive, Finance, Travel, Gaming', { type: 'multi', options: verticals }),
        { ...metricField, label: 'What metric can you work for?', wide: false }, field('channels', 'What channels can you work for?', Megaphone, 'Select channels', { type: 'multi', options: channels }),
        field('models', 'What models can you work in?', Layers, 'Select models', { type: 'multi', options: models }),
      ] },
      { title: 'Experience & Delivery', description: 'Share your past experience and working capabilities.', icon: Trophy, fields: [
        field('clients', 'Can you please let us know some of your historic clients that have worked with?', Users, 'e.g. Brand A, Brand B, Brand C', { type: 'textarea', wide: true }),
        field('previews', 'Would you be able to provide previews/placement screenshots if requested?', null, '', { type: 'radio' }),
        { ...incentive, label: 'What incentive(s) would you be able to push?' },
        { ...creatives, label: 'Can you build your own creatives?' }, integration,
      ] },
    ],
    footer: [[Rocket, 'Quick Onboarding'], [ShieldCheck, 'Transparent & Compliant'], [Coins, 'Reliable Payouts'], [Globe, 'Global Reach']],
  },
};

function Field({ item }) {
  const [selected, setSelected] = useState([]);
  const Icon = item.icon;
  const id = `onboarding-${item.name}`;
  const label = <>{item.label}{item.required && <span className="ob-required" aria-hidden="true"> *</span>}</>;
  if (item.type === 'checks' || item.type === 'radio') return <fieldset className={`ob-field ${item.wide ? 'ob-wide' : ''}`}>
    <legend>{label}</legend><div className="ob-choices">{(item.type === 'radio' ? ['Yes', 'No'] : item.options).map(option => <label key={option}>
      <input type={item.type === 'radio' ? 'radio' : 'checkbox'} name={item.name} value={option} required={item.type === 'radio' && item.required} />{option}
    </label>)}</div>
  </fieldset>;
  return <div className={`ob-field ${item.wide ? 'ob-wide' : ''}`}>
    <label id={`${id}-label`} htmlFor={item.type === 'multi' ? undefined : id}>{label}</label>
    {item.type === 'multi' ? <details className="ob-multi">
      <summary aria-labelledby={`${id}-label ${id}-value`}><Icon aria-hidden="true" /><span id={`${id}-value`}>{selected.length ? selected.join(', ') : item.placeholder}</span><ChevronDown aria-hidden="true" /></summary>
      <div className="ob-options">{item.options.map(option => <label key={option}><input type="checkbox" name={item.name} value={option} checked={selected.includes(option)} onChange={e => setSelected(values => e.target.checked ? [...values, option] : values.filter(v => v !== option))} />{option}</label>)}</div>
    </details> : <div className="ob-control">{Icon && <Icon aria-hidden="true" />}
      {item.type === 'textarea' ? <textarea id={id} name={item.name} placeholder={item.placeholder} required={item.required} maxLength={3000} rows={2} /> : item.type === 'select' ? <select id={id} name={item.name} defaultValue="" required={item.required}><option value="" disabled>{item.placeholder}</option>{item.options.map(option => <option key={option}>{option}</option>)}</select> : <input id={id} name={item.name} type={item.type || 'text'} placeholder={item.placeholder} required={item.required} maxLength={300} />}
    </div>}
  </div>;
}

export default function OnboardingPage() {
  const kind = window.location.pathname.includes('publisher') ? 'publisher' : 'advertiser';
  const config = configs[kind];
  const [notice, setNotice] = useState('');
  useEffect(() => { document.title = `${config.title} Onboarding | Pocco Locco Media`; }, [config.title]);
  const submit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const missing = config.sections.flatMap(s => s.fields).find(f => f.required && ['multi', 'checks'].includes(f.type) && !data.getAll(f.name).length);
    setNotice(missing ? `Please select at least one option for: ${missing.label}` : 'Online applications open soon. For now, please contact onboarding@Poccolocco.media. Your application has not been sent.');
  };
  return <div className={`onboarding-page ob-${kind}`}>
    <div className="ob-edge ob-edge-pink" aria-hidden="true" /><div className="ob-edge ob-edge-blue" aria-hidden="true" />
    <div className="ob-container">
      <section className="ob-hero">
        <div className="ob-intro"><h1><span>{config.title}</span><em>Onboarding</em></h1><p>{config.subtitle}</p>
          <div className="ob-benefits">{config.benefits.map(([Icon, text]) => <div key={text}><Icon aria-hidden="true" /><strong>{text}</strong></div>)}</div>
        </div>
        <img className="ob-hero-art" src={`/assets/onboarding-${kind}.webp`} alt={kind === 'publisher' ? 'Pocco Locco partner celebrating behind a laptop: monetize your traffic with real brands' : 'Pocco Locco advertiser behind a laptop: get qualified leads and real results'} fetchPriority="high" width="850" height="680" />
      </section>
      <form className="ob-application" onSubmit={submit}>
        <div className="ob-form-card">{config.sections.map((section, index) => <section className="ob-section" key={section.title} aria-labelledby={`ob-section-${index}`}>
          <div className="ob-section-aside"><span className="ob-number">{index + 1}.</span><div><h2 id={`ob-section-${index}`}>{section.title}</h2><p>{section.description}</p><section.icon className="ob-section-icon" aria-hidden="true" /></div></div>
          <div className="ob-fields">{section.fields.map(item => <Field item={item} key={item.name} />)}</div>
        </section>)}</div>
        <div className="ob-submit-wrap"><button type="submit" className="ob-submit">Submit {config.title} Application <ArrowRight aria-hidden="true" /></button></div>
        {notice && <div className="ob-notice" role="status">{notice}{notice.startsWith('Online') && <> <a href="mailto:onboarding@Poccolocco.media">Email onboarding team <ArrowRight aria-hidden="true" /></a></>}</div>}
      </form>
      <section className="ob-trust" aria-label="Onboarding benefits"><img src="/assets/onboarding-brain.webp" alt="Pocco Locco mascot" loading="lazy" width="200" height="200" /><div>{config.footer.map(([Icon, text]) => <div key={text}><Icon aria-hidden="true" /><strong>{text}</strong></div>)}</div></section>
      <div className="ob-bottom"><a href="/">Pocco Locco Media</a><a href="mailto:onboarding@Poccolocco.media">onboarding@Poccolocco.media</a></div>
    </div>
  </div>;
}
