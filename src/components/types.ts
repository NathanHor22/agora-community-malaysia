export type ManifestComponent = {
  name: string;
  label: string;
  partNumber?: string;
  role?: string;
};

export type ManifestGroup = {
  name: string;
  label: string;
  explode?: [number, number, number];
  components?: ManifestComponent[];
};

export type Manifest = {
  part: string;
  groups: ManifestGroup[];
  triangles?: number;
  estimated?: string[];
  sources?: string[];
};
