export default function PeopleFirst() {
  return (
    <section
      id="culture"
      data-section="culture"
      data-label="Culture"
      className="max-w-1600px mx-auto px-16px sm:px-24px py-80px grid grid-cols-1 lg:grid-cols-2 gap-60px items-center"
    >
      <div className="aspect-4/3 clip-path-card bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80&auto=format&fit=crop')] bg-cover bg-center" />

      <div>
        <p className="text-xs uppercase tracking-0.3em text-primary mb-16px">Our culture</p>

        <h2 className="text-3xl sm:text-7xl mb-20px">
          At Graviton, we put <span className="text-primary">people first.</span>
        </h2>

        <p className="text-muted-foreground mb-16px">
          Senior teams. Outcome-led work. A real investment in your craft. We hire smart, curious
          humans and give them the trust, mentorship and projects to do the best work of their
          careers.
        </p>

        <ul className="space-y-8px text-sm">
          <li>• Learning budget for HR Tech certifications and international conferences</li>
          <li>• Mentorship from enterprise HR CRM & AI platform architects</li>
          <li>• Flexible, remote-first autonomy across global innovation hubs</li>
          <li>• Comprehensive health, wellness, ergonomic workstations and coworking stipends</li>
        </ul>
      </div>
    </section>
  );
}
