import React, { useState, useMemo } from "react";
import {
  Search,
  MapPin,
  Briefcase,
  DollarSign,
  ArrowRight,
  Check,
  Sparkles,
  RotateCcw,
  Laptop,
  TrendingUp,
  Globe2,
  ShieldCheck,
  X,
  Building2,
} from "lucide-react";
import { AvailableJob } from "../../types/candidate";
import { OPEN_POSITIONS_CATALOG } from "../../data/mockCandidateData";
import { toast } from "../../lib/sweetalert";
import { formatSalaryRangeDisplay } from "@talent-flow/api";

interface SearchJobsViewProps {
  availableJobs?: AvailableJob[];
  appliedJobIds?: string[];
  onApplyJob: (job: AvailableJob) => void;
  onGoToMyApplications: () => void;
  onSelectJobForFullPage: (job: AvailableJob) => void;
  onBrowseCompanies?: () => void;
  brandName?: string;
  companyFilter?: string;
  onClearCompanyFilter?: () => void;
}

export const SearchJobsView: React.FC<SearchJobsViewProps> = ({
  availableJobs = OPEN_POSITIONS_CATALOG,
  appliedJobIds = [],
  onApplyJob,
  onGoToMyApplications,
  onSelectJobForFullPage,
  onBrowseCompanies,
  brandName = "Graviton",
  companyFilter,
  onClearCompanyFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCompany, setSelectedCompany] = useState<string>(companyFilter || "All");
  const [selectedExperience, setSelectedExperience] = useState<string>("All");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] = useState<string>("All");
  const [selectedWorkModes, setSelectedWorkModes] = useState<string[]>([]);

  // Update selectedCompany when companyFilter prop changes
  React.useEffect(() => {
    if (companyFilter) {
      setSelectedCompany(companyFilter);
    }
  }, [companyFilter]);

  // Companies list
  const companiesList = useMemo(() => {
    const set = new Set<string>();
    availableJobs.forEach((j) => {
      if (j.companyName) set.add(j.companyName);
    });
    return ["All", ...Array.from(set)];
  }, [availableJobs]);

  // Departments list
  const departments = useMemo(() => {
    const set = new Set<string>();
    availableJobs.forEach((j) => {
      if (j.department) set.add(j.department);
    });
    return ["All", ...Array.from(set)];
  }, [availableJobs]);

  // Locations list
  const locations = useMemo(() => {
    const set = new Set<string>();
    availableJobs.forEach((j) => {
      if (j.location) {
        const city = j.location.split("(")[0].trim();
        set.add(city);
      }
    });
    return ["All", ...Array.from(set)];
  }, [availableJobs]);

  // Toggle work mode
  const toggleWorkMode = (mode: string) => {
    setSelectedWorkModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode],
    );
  };

  // Filter Jobs reactively using the "Find Your Match" controls
  const filteredJobs = useMemo(() => {
    return availableJobs.filter((job) => {
      // 1. Search Query Match
      const query = searchTerm.trim().toLowerCase();
      const matchSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        (job.country && job.country.toLowerCase().includes(query)) ||
        (job.department && job.department.toLowerCase().includes(query)) ||
        (job.description && job.description.toLowerCase().includes(query)) ||
        (job.skills && job.skills.some((s) => s.toLowerCase().includes(query)));

      // 2. Experience Level Match
      const matchExp =
        selectedExperience === "All" ||
        (selectedExperience === "Entry" && job.experienceLevel === "Entry") ||
        (selectedExperience === "Mid" && job.experienceLevel === "Mid-level") ||
        (selectedExperience === "Senior" && job.experienceLevel === "Senior") ||
        (selectedExperience === "Lead" &&
          (job.experienceLevel === "Lead / Staff" || job.experienceLevel === "Executive"));

      // 3. Department Match
      const matchDept = selectedDepartment === "All" || job.department === selectedDepartment;

      // 4. Location Match
      const matchLocation =
        selectedLocation === "All" ||
        job.location.toLowerCase().includes(selectedLocation.toLowerCase()) ||
        (job.country && job.country.toLowerCase().includes(selectedLocation.toLowerCase()));

      // 5. Company Match
      const matchCompany =
        selectedCompany === "All" ||
        (job.companyName && job.companyName.toLowerCase() === selectedCompany.toLowerCase()) ||
        (!job.companyName &&
          (selectedCompany.toLowerCase() === "graviton" ||
            selectedCompany.toLowerCase() === brandName.toLowerCase()));

      // 6. Work Mode Match
      const matchWorkMode =
        selectedWorkModes.length === 0 ||
        selectedWorkModes.some((mode) => {
          if (mode === "Remote")
            return (
              job.type.toLowerCase().includes("remote") ||
              job.location.toLowerCase().includes("remote")
            );
          if (mode === "Hybrid")
            return (
              job.type.toLowerCase().includes("hybrid") ||
              job.location.toLowerCase().includes("hybrid")
            );
          if (mode === "On Site")
            return (
              !job.location.toLowerCase().includes("remote") &&
              !job.location.toLowerCase().includes("hybrid")
            );
          if (mode === "Freelance")
            return (
              job.type.toLowerCase().includes("contract") ||
              job.type.toLowerCase().includes("freelance")
            );
          return true;
        });

      return matchSearch && matchExp && matchDept && matchLocation && matchCompany && matchWorkMode;
    });
  }, [
    availableJobs,
    searchTerm,
    selectedCompany,
    selectedExperience,
    selectedDepartment,
    selectedLocation,
    selectedWorkModes,
    brandName,
  ]);

  const handleApplyClick = (job: AvailableJob) => {
    onApplyJob(job);
    toast.success(`Application submitted for ${job.title}!`);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCompany("All");
    setSelectedExperience("All");
    setSelectedDepartment("All");
    setSelectedLocation("All");
    setSelectedWorkModes([]);
    if (onClearCompanyFilter) onClearCompanyFilter();
  };

  const isFiltered =
    Boolean(searchTerm) ||
    selectedCompany !== "All" ||
    selectedExperience !== "All" ||
    selectedDepartment !== "All" ||
    selectedLocation !== "All" ||
    selectedWorkModes.length > 0;

  return (
    <div className="space-y-32px animate-fadeIn font-sans text-slate-800 dark:text-slate-100 pb-48px">
      {/* =========================================================================
          "FIND YOUR MATCH" SEARCH & FILTER (WITH CLIP-PATH-CARD)
         ========================================================================= */}
      <div className="clip-path-card bg-white dark:bg-slate-900 p-24px sm:p-40px relative border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all">
        {/* Top Right Results Count Badge */}
        <div className="sm:absolute top-32px right-32px mb-16px sm:mb-0px inline-flex items-center gap-6px bg-lime-cream text-slate-900 text-xs sm:text-sm px-16px sm:px-20px py-6px sm:py-8px rounded-full font-semibold shadow-2xs">
          <Sparkles className="w-14px h-14px text-slate-800" />
          <span>
            {filteredJobs.length} of {availableJobs.length} Open positions
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-medium text-graphite-dark dark:text-white tracking-tight mb-8px sm:mb-12px">
          Find your match
        </h1>

        <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-lg mb-24px sm:mb-32px max-w-2xl">
          Explore exciting career opportunities in {brandName}. Filter by keywords, role level,
          department, or work modes below.
        </p>

        {/* Search Input Bar */}
        <div className="relative mb-16px sm:mb-20px">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Skills, Job title, or Keyword..."
            className="w-full bg-cloud-grey dark:bg-slate-800 px-20px py-14px sm:py-16px pr-80px rounded-xl border border-gray-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 text-slate-800 dark:text-slate-100 placeholder-gray-400 shadow-2xs"
          />
          {searchTerm ? (
            <button
              onClick={() => setSearchTerm("")}
              className="clip-path-button-sm absolute right-16px top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer px-10px py-4px bg-white dark:bg-slate-700"
            >
              Clear
            </button>
          ) : (
            <Search className="absolute right-16px top-1/2 -translate-y-1/2 w-16px h-16px text-slate-400 pointer-events-none" />
          )}
        </div>

        {/* Dropdown Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12px sm:gap-16px mb-20px sm:mb-24px">
          {/* Company Filter */}
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            className="px-16px py-12px sm:py-14px bg-cloud-grey dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 text-xs sm:text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer font-medium"
          >
            <option value="All">All Companies ({availableJobs.length} roles)</option>
            {companiesList
              .filter((c) => c !== "All")
              .map((comp) => (
                <option key={comp} value={comp}>
                  {comp}
                </option>
              ))}
          </select>

          {/* Experience Filter */}
          <select
            value={selectedExperience}
            onChange={(e) => setSelectedExperience(e.target.value)}
            className="px-16px py-12px sm:py-14px bg-cloud-grey dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 text-xs sm:text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
          >
            <option value="All">Select Experience</option>
            <option value="Entry">Entry-Level (0-2 yrs)</option>
            <option value="Mid">Mid-Level (3-5 yrs)</option>
            <option value="Senior">Senior (5-8 yrs)</option>
            <option value="Lead">Lead / Principal (8+ yrs)</option>
          </select>

          {/* Department Filter */}
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-16px py-12px sm:py-14px bg-cloud-grey dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 text-xs sm:text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
          >
            <option value="All">Select Department</option>
            {departments
              .filter((d) => d !== "All")
              .map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
          </select>

          {/* Location Filter */}
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-16px py-12px sm:py-14px bg-cloud-grey dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 text-xs sm:text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
          >
            <option value="All">Select Location</option>
            {locations
              .filter((l) => l !== "All")
              .map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
          </select>
        </div>

        {/* Bottom Work Mode Checkboxes & Reset Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-16px pt-12px border-t border-slate-200/80 dark:border-slate-800">
          {/* Work Mode Checkboxes */}
          <div className="flex flex-wrap gap-16px sm:gap-24px text-xs sm:text-sm text-gray-700 dark:text-gray-300">
            {["Freelance", "Remote", "Hybrid", "On Site"].map((mode) => (
              <label key={mode} className="flex items-center gap-8px cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={selectedWorkModes.includes(mode)}
                  onChange={() => toggleWorkMode(mode)}
                  className="w-16px h-16px rounded text-orange-500 focus:ring-orange-400 border-gray-300"
                />
                <span className="font-medium">{mode}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-12px">
            {isFiltered && (
              <button
                onClick={handleResetFilters}
                className="clip-path-button-sm text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-6px cursor-pointer px-12px py-4px bg-rose-50 dark:bg-rose-950/40"
              >
                <RotateCcw className="w-14px h-14px" />
                <span>Reset Filters</span>
              </button>
            )}

            {onBrowseCompanies && (
              <button
                onClick={onBrowseCompanies}
                className="inline-flex items-center gap-6px px-14px py-6px rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800/60 text-xs font-semibold hover:bg-orange-100 transition-colors cursor-pointer"
              >
                <Building2 className="w-14px h-14px" />
                <span>View All Companies</span>
              </button>
            )}

            <button
              onClick={() => {
                toast.info(`Showing ${filteredJobs.length} matching vacancies`);
              }}
              className="flex items-center gap-8px text-sm sm:text-base font-semibold text-black dark:text-white group cursor-pointer"
            >
              <span>Search jobs</span>
              <span className="text-orange-500 text-lg group-hover:translate-x-4px transition-transform">
                →
              </span>
            </button>
          </div>
        </div>

        {/* Active Filter Chips Pill Row */}
        {isFiltered && (
          <div className="flex flex-wrap items-center gap-8px pt-12px mt-12px border-t border-slate-200/60 dark:border-slate-800/80 text-xs">
            <span className="text-slate-400 font-medium">Active filters:</span>
            {selectedCompany !== "All" && (
              <span className="inline-flex items-center gap-4px px-10px py-4px bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300 rounded-full font-semibold">
                <Building2 className="w-12px h-12px" />
                Company: {selectedCompany}
                <button
                  onClick={() => {
                    setSelectedCompany("All");
                    if (onClearCompanyFilter) onClearCompanyFilter();
                  }}
                  className="hover:text-rose-500 cursor-pointer ml-2px"
                >
                  <X className="w-12px h-12px" />
                </button>
              </span>
            )}
            {searchTerm && (
              <span className="inline-flex items-center gap-4px px-10px py-4px bg-cloud-grey dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full font-medium">
                Keyword: "{searchTerm}"
                <button
                  onClick={() => setSearchTerm("")}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-12px h-12px" />
                </button>
              </span>
            )}
            {selectedExperience !== "All" && (
              <span className="inline-flex items-center gap-4px px-10px py-4px bg-cloud-grey dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full font-medium">
                Exp: {selectedExperience}
                <button
                  onClick={() => setSelectedExperience("All")}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-12px h-12px" />
                </button>
              </span>
            )}
            {selectedDepartment !== "All" && (
              <span className="inline-flex items-center gap-4px px-10px py-4px bg-cloud-grey dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full font-medium">
                Dept: {selectedDepartment}
                <button
                  onClick={() => setSelectedDepartment("All")}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-12px h-12px" />
                </button>
              </span>
            )}
            {selectedLocation !== "All" && (
              <span className="inline-flex items-center gap-4px px-10px py-4px bg-cloud-grey dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full font-medium">
                Loc: {selectedLocation}
                <button
                  onClick={() => setSelectedLocation("All")}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-12px h-12px" />
                </button>
              </span>
            )}
            {selectedWorkModes.map((mode) => (
              <span
                key={mode}
                className="inline-flex items-center gap-4px px-10px py-4px bg-cloud-grey dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full font-medium"
              >
                {mode}
                <button
                  onClick={() => toggleWorkMode(mode)}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-12px h-12px" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
          3. MATCHING JOBS GRID (WITH CLIP-SERVICE CORNERS)
         ========================================================================= */}
      {filteredJobs.length === 0 ? (
        <div className="clip-path-card bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 p-48px text-center space-y-16px shadow-sm">
          <div className="w-48px h-48px rounded-full bg-orange-50 dark:bg-orange-950 text-orange-500 flex items-center justify-center mx-auto">
            <Search className="w-24px h-24px" />
          </div>
          <div className="space-y-4px">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              No open positions match your search criteria
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try searching with different keywords, removing work-mode restrictions, or resetting
              the department dropdown.
            </p>
          </div>
          <button
            onClick={handleResetFilters}
            className="clip-path-button-sm px-20px py-8px bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16px sm:gap-20px">
          {filteredJobs.map((job) => {
            const isApplied = appliedJobIds.includes(job.id);

            return (
              <div
                key={job.id}
                onClick={() => onSelectJobForFullPage(job)}
                className="clip-service bg-white dark:bg-slate-850 border border-slate-200/90 dark:border-slate-800 p-20px sm:p-24px shadow-2xs hover:shadow-md hover:border-orange-300 dark:hover:border-orange-500/50 transition-all cursor-pointer group flex flex-col justify-between space-y-16px"
              >
                <div className="space-y-12px">
                  {/* Top metadata row */}
                  <div className="flex items-center justify-between gap-8px flex-wrap">
                    <div className="flex items-center gap-6px flex-wrap">
                      <span className="px-10px py-2px rounded-full text-10.5px font-semibold bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 flex items-center gap-4px">
                        <Building2 className="w-12px h-12px" />
                        <span>{job.companyName || brandName}</span>
                      </span>
                      <span className="px-10px py-2px rounded-full text-10.5px font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                        {job.department || "Engineering"}
                      </span>
                    </div>
                    <span className="text-11px text-slate-400 font-medium">
                      {job.postedDate || "Recently posted"}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-orange-500 transition-colors leading-snug">
                    {job.title}
                  </h3>

                  {/* Quick Meta Row */}
                  <div className="flex flex-wrap items-center gap-y-6px gap-x-12px text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-4px">
                      <MapPin className="w-14px h-14px text-slate-400 shrink-0" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-4px">
                      <Briefcase className="w-14px h-14px text-slate-400 shrink-0" />
                      <span>{job.type}</span>
                    </div>
                    <div className="flex items-center gap-4px">
                      <DollarSign className="w-14px h-14px text-emerald-500 shrink-0" />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {formatSalaryRangeDisplay(job.salaryRange)}
                      </span>
                    </div>
                  </div>

                  {/* Short Description */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Skills tags */}
                  {job.skills && job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-6px pt-4px">
                      {job.skills.slice(0, 3).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-8px py-2px bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-10.5px font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 3 && (
                        <span className="text-10px text-slate-400 font-semibold self-center">
                          +{job.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Action Footer */}
                <div className="pt-12px border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-8px">
                  <span className="text-xs font-semibold text-orange-500 group-hover:underline flex items-center gap-4px">
                    <span>Full Job Description</span>
                    <ArrowRight className="w-12px h-12px group-hover:translate-x-2px transition-transform" />
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isApplied) {
                        handleApplyClick(job);
                      } else {
                        onSelectJobForFullPage(job);
                      }
                    }}
                    className={`clip-path-button-sm px-14px py-6px text-xs font-bold transition-all cursor-pointer flex items-center gap-4px shadow-2xs ${
                      isApplied
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-900 dark:bg-slate-800 hover:bg-orange-500 text-white"
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <Check className="w-12px h-12px" />
                        <span>Applied ✓</span>
                      </>
                    ) : (
                      <>
                        <span>Quick Apply</span>
                        <ArrowRight className="w-12px h-12px" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          4. COMPANY PERKS & CULTURE BANNER (WITH CLIP-PATH-CARD)
         ========================================================================= */}
      <div className="clip-path-card bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 p-24px sm:p-40px text-white border border-slate-800 shadow-md space-y-24px">
        <div className="max-w-2xl space-y-8px">
          <div className="inline-flex items-center gap-6px px-12px py-4px rounded-full bg-white/10 text-sky-300 text-xs font-semibold">
            <Sparkles className="w-14px h-14px" />
            <span>Why Join {brandName}?</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Built for World-Class Builders & Innovators
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            We provide our teams with the autonomy, premier hardware, and flexible environment to do
            the best work of their careers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-16px">
          <div className="clip-service p-16px bg-white/5 border border-white/10 space-y-8px">
            <Globe2 className="w-20px h-20px text-sky-cyan" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-white">
              Global Remote First
            </h4>
            <p className="text-11px text-slate-300 leading-normal">
              Work from anywhere with a $3,000 home workstation stipend and flexible hours.
            </p>
          </div>

          <div className="clip-service p-16px bg-white/5 border border-white/10 space-y-8px">
            <Laptop className="w-20px h-20px text-orange-400" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-white">Top-Tier Gear</h4>
            <p className="text-11px text-slate-300 leading-normal">
              Choose an Apple M3 Max MacBook Pro or Dell XPS 16 Developer Edition with 4K display.
            </p>
          </div>

          <div className="clip-service p-16px bg-white/5 border border-white/10 space-y-8px">
            <TrendingUp className="w-20px h-20px text-emerald-400" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-white">
              Equity Ownership
            </h4>
            <p className="text-11px text-slate-300 leading-normal">
              Direct stock options grant and 401(k) matching with comprehensive healthcare.
            </p>
          </div>

          <div className="clip-service p-16px bg-white/5 border border-white/10 space-y-8px">
            <ShieldCheck className="w-20px h-20px text-purple-400" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-white">
              Growth & Learning
            </h4>
            <p className="text-11px text-slate-300 leading-normal">
              £2,500 annual conference and education stipend to accelerate your career mastery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
