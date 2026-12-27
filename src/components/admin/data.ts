import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { listAllJobPostingsAdmin, type JobPosting } from "@/lib/jobs.functions";
import { listOffers, type Offer } from "@/lib/offers.functions";
import {
  createSubmissionAdmin,
  deleteSubmissionAdmin,
  listSubmissions,
  updateSubmissionDetailsAdmin,
  updateSubmissionStatus,
} from "@/lib/submissions.functions";
import { says, type SubmissionRow, type SubmissionStatus } from "./shared";

const PEOPLE = ["admin", "people"];
const JOBS = ["admin", "jobs"];
const OFFERS = ["admin", "offers"];

/** Everything the admin pages show, and what can be done with the people in it. */
export function useAdminData(email: string) {
  const cache = useQueryClient();
  const getPeople = useServerFn(listSubmissions);
  const getJobs = useServerFn(listAllJobPostingsAdmin);
  const getOffers = useServerFn(listOffers);
  const status = useServerFn(updateSubmissionStatus);
  const details = useServerFn(updateSubmissionDetailsAdmin);
  const create = useServerFn(createSubmissionAdmin);
  const drop = useServerFn(deleteSubmissionAdmin);

  const people = useQuery({ queryKey: PEOPLE, queryFn: () => getPeople() });
  const jobs = useQuery({ queryKey: JOBS, queryFn: () => getJobs() });
  const offers = useQuery({
    queryKey: OFFERS,
    queryFn: async () => {
      const a = await getOffers();
      if (!a.ok) throw new Error(a.error);
      return a.offers;
    },
    retry: false,
  });

  const put = (row: SubmissionRow) =>
    cache.setQueryData<SubmissionRow[]>(PEOPLE, (all) =>
      all?.map((s) => (s.id === row.id ? row : s)),
    );
  /** Shows the change at once and takes it back if the server says no. */
  async function edit(before: SubmissionRow, after: SubmissionRow, call: () => Promise<unknown>) {
    put(after);
    try {
      await call();
      return true;
    } catch (e) {
      put(before);
      toast.error(says(e));
      return false;
    }
  }

  return {
    // The job openings are kept in a row of the same table. It is not a person, and deleting it
    // would delete every opening.
    people: (people.data ?? []).filter((s) => s.enquiry_type !== "Job_Postings_Store"),
    jobs: (jobs.data ?? []) as JobPosting[],
    offers: offers.data ?? [],
    loading: people.isPending || jobs.isPending || offers.isPending,
    failed: people.error ?? jobs.error,
    offersFailed: offers.error,
    reload: () => cache.invalidateQueries({ queryKey: ["admin"] }),
    reloadJobs: () => cache.invalidateQueries({ queryKey: JOBS }),
    putPerson: put,
    putOffer: (o: Offer) => {
      cache.setQueryData<Offer[]>(OFFERS, (all = []) =>
        all.some((x) => x.id === o.id) ? all.map((x) => (x.id === o.id ? o : x)) : [o, ...all],
      );
    },
    dropOffer: (id: string) =>
      cache.setQueryData<Offer[]>(OFFERS, (all) => all?.filter((x) => x.id !== id)),
    reloadOffers: () => cache.invalidateQueries({ queryKey: OFFERS }),
    reloadPeople: () => cache.invalidateQueries({ queryKey: PEOPLE }),

    setStatus: (row: SubmissionRow, to: SubmissionStatus) =>
      edit(row, { ...row, status: to }, () => status({ data: { id: row.id, status: to } })),
    async saveNotes(row: SubmissionRow, notes: string) {
      const change = {
        notes,
        notesUpdatedBy: email,
        notesUpdatedAt: new Date().toISOString(),
      };
      const next = { ...(row.details as Record<string, unknown> | null), ...change };
      const after = { ...row, details: next as unknown as SubmissionRow["details"] };
      if (await edit(row, after, () => details({ data: { id: row.id, details: change } })))
        toast.success("Notes saved.");
    },
    async remove(row: SubmissionRow) {
      try {
        await drop({ data: { id: row.id } });
        cache.setQueryData<SubmissionRow[]>(PEOPLE, (all) => all?.filter((s) => s.id !== row.id));
        toast.success(`${row.name} is deleted.`);
      } catch (e) {
        toast.error(says(e));
      }
    },
    async add(data: Record<string, unknown>) {
      const res = await create({ data });
      cache.setQueryData<SubmissionRow[]>(PEOPLE, (all = []) => [
        res.data as SubmissionRow,
        ...all,
      ]);
    },
  };
}
export type AdminData = ReturnType<typeof useAdminData>;
