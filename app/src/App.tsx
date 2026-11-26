import { useEffect, useRef, useState } from "react";
import type { CommandNames, Sxc } from "@2sic.com/2sxc-typings";
import type { Franchise } from "./models/Franchise";
import FranchiseCard from "./components/FranchiseCard";
import ConferenceFilter from "./components/ConferenceFilter";
import * as toolbar from "./actions/toolbar";
import React from "react";

interface AppProps {
  /** 2sxc context of the module this app is mounted in (undefined when running standalone on localhost:5173) */
  sxc?: Sxc;
  /** live, staging or local - use it e.g. for edition specific APIs: `app/auto/${edition}/api/...` */
  edition: string;
}

export default function App({ sxc }: AppProps) {
  const [franchises, setFranchises] = useState<Franchise[]>([]);
  const [conferenceFilter, setConferenceFilter] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleAddClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!containerRef.current) return;
    const params = { contentType: "Franchise" };
    toolbar.openDialog(containerRef.current, event, "edit" as CommandNames, params);
  };

  const filteredFranchises = conferenceFilter
    ? franchises.filter(
        f => f.Conference?.[0]?.Title === conferenceFilter
      )
    : franchises;

  useEffect(() => {
    const fetchData = async () => {
      if (!sxc) {
        console.warn("No 2sxc context - app is probably running standalone.");
        return;
      }

      try {
        // relative path: 2sxc resolves it to the current app, no hardcoded app name needed
        const data = await sxc.webApi.fetchJson("app/auto/data/Franchise");
        setFranchises(data);
      } catch (err) {
        console.error("Failed to fetch franchise data:", err);
      }
    };

    fetchData();
  }, [sxc]);

  return (
    <div className="container my-4" ref={containerRef}>
      <h2 className="mb-4">NBA Franchises</h2>

      <div className="d-flex justify-content-between align-items-center">
        <ConferenceFilter
          value={conferenceFilter}
          onChange={setConferenceFilter}
        />

        <button
          className="btn btn-success mb-3"
          onClick={handleAddClick}
          type="button"
        >
          Add Franchise
        </button>
      </div>

      <div className="row">
        {filteredFranchises.map((f: Franchise) => (
          <div className="col-md-4 mb-4" key={f.Id}>
            <FranchiseCard franchise={f} />
          </div>
        ))}
      </div>
    </div>
  );
}