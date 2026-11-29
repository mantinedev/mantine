export interface PresetSource {
  imports: Record<string, string[]>;
  helpers: string;
  components: string | null;
  variantColorResolver: string | null;
  css: string | null;
  fontRequests: string[];
}

export async function loadPresetSource(presetId: string): Promise<PresetSource> {
  const module = await import(`./sources/${presetId}.json`);
  return module.default as PresetSource;
}
