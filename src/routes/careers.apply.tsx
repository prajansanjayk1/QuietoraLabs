import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { PageHero } from "@/components/site/primitives";
import {
  listJobPostings,
  submitJobApplication,
  uploadResumeFile,
  type JobPosting,
  DEFAULT_JOB_POSTINGS,
} from "@/lib/jobs.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

interface ApplySearchParams {
  role?: string | undefined;
}

export const Route = createFileRoute("/careers/apply")({
  validateSearch: (search: Record<string, unknown>): ApplySearchParams => {
    return {
      role: typeof search["role"] === "string" ? (search["role"] as string) : undefined,
    };
  },
  head: () =>
    pageMeta("Apply for a job", "Apply to Quietora Labs. Remote in India, equity as well as pay."),
  component: CareersApplyPage,
});

function CareersApplyPage() {
  const search = useSearch({ from: "/careers/apply" });
  const getJobsFn = useServerFn(listJobPostings);
  const submitAppFn = useServerFn(submitJobApplication);
  const uploadResumeFn = useServerFn(uploadResumeFile);

  const [jobs, setJobs] = useState<JobPosting[]>(DEFAULT_JOB_POSTINGS);
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);

  // Other / Custom Role State
  const [isOtherRole, setIsOtherRole] = useState(false);
  const [customRoleTitle, setCustomRoleTitle] = useState("");
  const [customDepartment, setCustomDepartment] = useState("");

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [workStyle, setWorkStyle] = useState("Remote (India)");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [yearsExperience, setYearsExperience] = useState("2-5 years");
  const [noticePeriod, setNoticePeriod] = useState("30 days");
  const [expectedCtc, setExpectedCtc] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [projectHighlight, setProjectHighlight] = useState("");
  const [consent, setConsent] = useState(false);

  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeFilename, setResumeFilename] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successResult, setSuccessResult] = useState<{
    referenceId: string;
    roleTitle: string;
    email: string;
  } | null>(null);

  // Load jobs and match search param
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const fetched = await getJobsFn();
        if (mounted && fetched && fetched.length > 0) {
          setJobs(fetched);
          matchSelectedRole(fetched, search.role);
        } else if (mounted) {
          matchSelectedRole(DEFAULT_JOB_POSTINGS, search.role);
        }
      } catch (e) {
        console.warn("Failed to load jobs list:", e);
        if (mounted) matchSelectedRole(DEFAULT_JOB_POSTINGS, search.role);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [search.role]);

  function matchSelectedRole(availableJobs: JobPosting[], roleQuery?: string) {
    if (!roleQuery) return;

    const cleanQuery = roleQuery.toLowerCase().trim();
    if (cleanQuery === "other" || cleanQuery === "custom" || cleanQuery === "general") {
      setIsOtherRole(cleanQuery !== "general");
      setSelectedJob(null);
      return;
    }

    const match = availableJobs.find(
      (j) =>
        j.id.toLowerCase() === cleanQuery ||
        j.slug.toLowerCase() === cleanQuery ||
        j.title.toLowerCase().includes(cleanQuery),
    );

    if (match) {
      setSelectedJob(match);
      setIsOtherRole(false);
    } else {
      // Custom typed role
      setIsOtherRole(true);
      setSelectedJob(null);
      setCustomRoleTitle(roleQuery);
    }
  }

  // Handle direct file upload to Supabase Storage
  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setUploadError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("That file is over 10 MB. Choose a smaller one, or paste a link to it.");
      return;
    }

    const allowedExtensions = [".pdf", ".doc", ".docx", ".rtf"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setUploadError("Please upload a PDF, DOC, or DOCX document.");
      return;
    }

    setResumeFile(file);
    setResumeFilename(file.name);
    setUploadingResume(true);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const res = reader.result as string;
          const base64 = res.split(",")[1];
          if (base64) resolve(base64);
          else reject(new Error("Failed to encode resume file."));
        };
        reader.onerror = () => reject(new Error("File read error"));
      });
      reader.readAsDataURL(file);
      const fileBase64 = await base64Promise;

      const uploadRes = await uploadResumeFn({
        data: {
          fileName: file.name,
          fileBase64,
          contentType: file.type || "application/pdf",
        },
      });

      if (uploadRes && uploadRes.ok && uploadRes.url) {
        setResumeUrl(uploadRes.url);
      } else {
        throw new Error("Did not receive a valid file URL.");
      }
    } catch (err: unknown) {
      console.error("Resume upload exception:", err);
      const msg = err instanceof Error ? err.message : "Upload failed";
      setUploadError(`${msg}. Please try again or paste a link to it below.`);
      setResumeFile(null);
      setResumeFilename("");
    } finally {
      setUploadingResume(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!fullName.trim() || !email.trim() || !phone.trim() || !location.trim()) {
      setFormError("Please fill out all required contact fields.");
      return;
    }

    if (isOtherRole && !customRoleTitle.trim()) {
      setFormError("Please say what you would call the job.");
      return;
    }

    if (!linkedinUrl.trim()) {
      setFormError("Please provide your LinkedIn profile address.");
      return;
    }

    if (!resumeUrl.trim()) {
      setFormError("Please add your CV, as a file or a link.");
      return;
    }

    if (!coverLetter.trim() || coverLetter.trim().length < 30) {
      setFormError("Please write at least 30 characters about why this, and why now.");
      return;
    }

    if (!consent) {
      setFormError("Please tick the box so we may keep your details.");
      return;
    }

    setIsSubmitting(true);
    try {
      const activeRoleTitle = isOtherRole
        ? customRoleTitle.trim() || "Something else"
        : selectedJob
          ? selectedJob.title
          : "General application";

      const activeJobId = isOtherRole
        ? `custom-${Date.now().toString(36)}`
        : selectedJob
          ? selectedJob.id
          : "general-application";

      const activeJobSlug = isOtherRole
        ? "custom-proposed-role"
        : selectedJob
          ? selectedJob.slug
          : "general";

      const res = await submitAppFn({
        data: {
          jobId: activeJobId,
          jobSlug: activeJobSlug,
          roleTitle: activeRoleTitle,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          location: location.trim(),
          workStyle,
          linkedinUrl: linkedinUrl.trim(),
          portfolioUrl: portfolioUrl.trim() || undefined,
          yearsExperience,
          noticePeriod,
          expectedCtc: expectedCtc.trim() || undefined,
          resumeUrl: resumeUrl.trim(),
          resumeFilename: resumeFilename || resumeFile?.name || "Resume.pdf",
          coverLetter: coverLetter.trim(),
          projectHighlight: projectHighlight.trim() || undefined,
          consent: true,
        },
      });

      if (res && res.ok) {
        setSuccessResult({
          referenceId: res.referenceId,
          roleTitle: res.roleTitle,
          email: res.email,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err: unknown) {
      console.error("Application submission failed:", err);
      setFormError(err instanceof Error ? err.message : "Submission failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const field = "mt-2 h-12 rounded-lg border-navy/25 bg-white text-base";
  const block = "grid gap-8 border-t border-navy/20 py-14 lg:grid-cols-[1fr_2fr] lg:gap-16";
  const heading = "text-2xl font-semibold text-navy md:text-3xl";
  const optional = <span className="font-normal text-muted-foreground"> (optional)</span>;

  if (successResult) {
    return (
      <PageHero
        title={`Thank you, ${fullName}.`}
        lead={`We have your application for ${successResult.roleTitle}.`}
      >
        <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-charcoal">
          <p>
            We read each one ourselves and write to {successResult.email} or your phone. If we both
            want to go on, we&apos;ll have a technical conversation, then a short piece of paid work
            together. There are no puzzle rounds.
          </p>
          <p>
            Your reference is <strong className="text-navy">{successResult.referenceId}</strong>.
            Keep it in case you write to us about this.
          </p>
          <Button asChild variant="outline" size="lg">
            <Link to="/careers">Back to careers</Link>
          </Button>
        </div>
      </PageHero>
    );
  }

  return (
    <>
      <PageHero title="Apply" lead="Tell us who you are and show us something you made." />
      <form onSubmit={handleSubmit} className="container-q pb-28">
        <section className={block}>
          <h2 className={heading}>The role</h2>
          <div className="space-y-6">
            <div>
              <Label htmlFor="role-select" className="text-base">
                Which one?
              </Label>
              <select
                id="role-select"
                value={isOtherRole ? "other" : selectedJob?.id || ""}
                onChange={(e) => {
                  if (e.target.value === "other") {
                    setIsOtherRole(true);
                    setSelectedJob(null);
                  } else {
                    setIsOtherRole(false);
                    setSelectedJob(jobs.find((j) => j.id === e.target.value) ?? null);
                  }
                }}
                className={cn("w-full border px-3", field)}
              >
                <option value="">General application</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
                <option value="other">Something else</option>
              </select>
            </div>
            {selectedJob && !isOtherRole && (
              <p className="leading-relaxed text-muted-foreground">
                {selectedJob.summary}{" "}
                {[selectedJob.location, selectedJob.type, selectedJob.salary_range]
                  .filter(Boolean)
                  .join(", ")}
                .
              </p>
            )}
            {isOtherRole && (
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <Label htmlFor="custom-role-title" className="text-base">
                    What would you call the job?
                  </Label>
                  <Input
                    id="custom-role-title"
                    required
                    value={customRoleTitle}
                    onChange={(e) => setCustomRoleTitle(e.target.value)}
                    className={field}
                  />
                </div>
                <div>
                  <Label htmlFor="custom-department" className="text-base">
                    What would you work on?{optional}
                  </Label>
                  <Input
                    id="custom-department"
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    className={field}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        <section className={block}>
          <h2 className={heading}>You</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <Label htmlFor="full-name" className="text-base">
                Full name
              </Label>
              <Input
                id="full-name"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <Label htmlFor="email" className="text-base">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <Label htmlFor="phone" className="text-base">
                Phone, with WhatsApp if you use it
              </Label>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-base">
                City and state
              </Label>
              <Input
                id="location"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={field}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="work-style" className="text-base">
                Where would you like to work from?
              </Label>
              <Input
                id="work-style"
                list="workstyle-presets"
                value={workStyle}
                onChange={(e) => setWorkStyle(e.target.value)}
                className={field}
              />
              <datalist id="workstyle-presets">
                <option value="Remote (India)" />
                <option value="Bengaluru, some days together" />
                <option value="Either is fine" />
              </datalist>
            </div>
          </div>
        </section>

        <section className={block}>
          <h2 className={heading}>Your work</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <Label htmlFor="linkedin" className="text-base">
                LinkedIn address
              </Label>
              <Input
                id="linkedin"
                type="url"
                placeholder="https://"
                required
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <Label htmlFor="portfolio" className="text-base">
                GitHub or your own site{optional}
              </Label>
              <Input
                id="portfolio"
                type="url"
                placeholder="https://"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                className={field}
              />
            </div>
            <div>
              <Label htmlFor="years-experience" className="text-base">
                Experience
              </Label>
              <Input
                id="years-experience"
                list="exp-presets"
                required
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                className={field}
              />
              <datalist id="exp-presets">
                <option value="Student or just graduated" />
                <option value="1-2 years" />
                <option value="2-5 years" />
                <option value="5-8 years" />
                <option value="More than 8 years" />
              </datalist>
            </div>
            <div>
              <Label htmlFor="notice-period" className="text-base">
                When could you start?
              </Label>
              <Input
                id="notice-period"
                list="notice-presets"
                required
                value={noticePeriod}
                onChange={(e) => setNoticePeriod(e.target.value)}
                className={field}
              />
              <datalist id="notice-presets">
                <option value="Within 15 days" />
                <option value="30 days" />
                <option value="60 days" />
                <option value="90 days" />
              </datalist>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="expected-ctc" className="text-base">
                Pay you have in mind, in rupees{optional}
              </Label>
              <Input
                id="expected-ctc"
                value={expectedCtc}
                onChange={(e) => setExpectedCtc(e.target.value)}
                className={field}
              />
            </div>
          </div>
        </section>

        <section className={block}>
          <h2 className={heading}>Your CV</h2>
          <div className="space-y-6">
            <div>
              <Label htmlFor="resume-file" className="text-base">
                PDF or Word, up to 10 MB
              </Label>
              <input
                id="resume-file"
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="mt-3 block w-full text-base text-muted-foreground file:mr-4 file:cursor-pointer file:rounded-full file:border file:border-navy/25 file:bg-white file:px-5 file:py-2.5 file:text-navy"
              />
              <p role="status" className="mt-2 text-muted-foreground">
                {uploadingResume ? "Uploading" : resumeFile ? "Ready to send." : ""}
              </p>
              {uploadError && (
                <p role="alert" className="mt-2 text-destructive">
                  {uploadError}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="resume-url" className="text-base">
                Or a link to it on Drive or Dropbox
              </Label>
              <Input
                id="resume-url"
                type="url"
                placeholder="https://"
                value={resumeFile ? "" : resumeUrl}
                disabled={Boolean(resumeFile)}
                onChange={(e) => {
                  setResumeUrl(e.target.value);
                  if (!resumeFilename) setResumeFilename("Google Drive Document");
                }}
                className={field}
              />
            </div>
          </div>
        </section>

        <section className={block}>
          <h2 className={heading}>In your words</h2>
          <div className="space-y-6">
            <div>
              <Label htmlFor="cover-letter" className="text-base">
                Why this, and why now?
              </Label>
              <Textarea
                id="cover-letter"
                rows={5}
                required
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="mt-2 rounded-lg border-navy/25 bg-white text-base"
              />
              <p className="mt-2 text-muted-foreground">At least 30 characters.</p>
            </div>
            <div>
              <Label htmlFor="project-highlight" className="text-base">
                Something you made that you&apos;re proud of{optional}
              </Label>
              <Textarea
                id="project-highlight"
                rows={4}
                value={projectHighlight}
                onChange={(e) => setProjectHighlight(e.target.value)}
                className="mt-2 rounded-lg border-navy/25 bg-white text-base"
              />
            </div>
            <div className="flex items-start gap-3">
              <Checkbox
                id="consent"
                checked={consent}
                onCheckedChange={(checked) => setConsent(checked === true)}
                className="mt-1"
              />
              <Label htmlFor="consent" className="text-base font-normal leading-relaxed">
                Quietora Labs may keep these details to consider me for a job, as the{" "}
                <Link to="/privacy" className="text-ocean underline underline-offset-2">
                  privacy policy
                </Link>{" "}
                explains.
              </Label>
            </div>
            {formError && (
              <p role="alert" className="text-destructive">
                {formError}
              </p>
            )}
            <Button type="submit" size="lg" disabled={isSubmitting || uploadingResume}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? "Sending" : "Send application"}
            </Button>
          </div>
        </section>
      </form>
    </>
  );
}
