export default function CareersSearch() {
  return (
    <section
      id="careers-search"
      data-section="careers-search"
      data-label="Search Jobs"
      className="py-64px px-16px bg-background"
    >
      <div className="clip-path-card max-w-7xl mx-auto bg-cloud-grey rounded-3xl p-40px relative">
        {/* Badge */}
        <div className="absolute top-32px right-32px bg-lime-cream text-sm px-20px py-8px rounded-full font-medium">
          784 Open positions
        </div>

        {/* Heading */}
        <h1 className="text-7xl text-graphite-dark mb-16px">Find your match</h1>

        <p className="text-gray-600 text-xl mb-40px">
          Explore exciting career opportunities in GlobalLogic
        </p>

        {/* Search Input */}
        <input
          type="text"
          placeholder="Search by Skills or Job title"
          className="w-full bg-white mb-24px px-20px py-16px rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
        />

        {/* Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16px mb-24px">
          <select className="px-20px py-16px bg-white rounded-lg border border-gray-200 text-gray-600">
            <option>Select Experience</option>
          </select>

          <select className="px-20px py-16px rounded-lg bg-white border border-gray-200 text-gray-600">
            <option>Select Location</option>
          </select>
        </div>

        {/* Bottom Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-24px">
          {/* Checkboxes */}
          <div className="flex flex-wrap gap-24px text-gray-700">
            {["Freelance", "Remote", "Hybrid", "On Site"].map((item) => (
              <label key={item} className="flex items-center gap-8px cursor-pointer">
                <input type="checkbox" className="w-16px h-16px" />
                {item}
              </label>
            ))}
          </div>

          {/* CTA */}
          <button className="flex items-center gap-8px text-lg font-medium text-black group">
            Search jobs
            <span className="text-orange-500 text-xl group-hover:translate-x-4px transition">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
