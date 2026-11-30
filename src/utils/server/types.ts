interface DataAccess {
  unique_files: number;
  opened_files: number;
  read_files: number;
  written_files: number;
  file_extensions: Record<string, number>;
}

interface Network {
  connect_events: number;
  unique_ips: number;
  unique_ports: number;
  unique_targets: number;
}

interface Process {
  executed_processes: number;
  clone_events: number;
  fork_events: number;
  execve_events: number;
}

interface DataQuality {
  total_events: number;
  dropped_events: number;
  malformed_events: number;
}

export interface AnalysisResult {
  package: string;
  version: string;
  cached: boolean;
  analysis: {
    implementation: string;
    status: "success" | "error";
    output: string;
    metrics: {
      code: string | undefined;
      message: string | undefined;
      data_access: DataAccess;
      network: Network;
      process: Process;
      data_quality: DataQuality;
    };
  };
  created_at: string;
  duration_ms: number;
}

export interface AnalysisStartResult {
  job_id: string;
  status: "started" | "error";
}

export interface StausUpdate {
  job_id: string;
  status: { status: string }; // Data structure probably a bit stupid, could be improved in the future
}

export interface AnalysisCompleted {
  job_id: string;
  status: { status: string };
  result: AnalysisResult;
}
