export type RegionCode = "AD" | "AL" | "BA" | "BU" | "CE" | "CU" | "DA" | "IN" | "KB" | "KL" | "KC" | "KR" | "KO" | "ME" | "MO" | "SE" | "TA" | "TY" | "UD" | "KK" | "SA" | "CR" | "DNR" | "LNR" | "ALT" | "ZAB" | "KAM" | "KDA" | "KYA" | "PER" | "PRI" | "STA" | "KHA" | "AMU" | "ARK" | "AST" | "BEL" | "BRY" | "VLA" | "VGG" | "VLG" | "VOR" | "ZAP" | "IVA" | "IRK" | "KGD" | "KLU" | "KEM" | "KIR" | "KOS" | "KGN" | "KRS" | "LEN" | "LIP" | "MAG" | "MOS" | "MUR" | "NIZ" | "NGR" | "NVS" | "OMS" | "ORE" | "ORL" | "PNZ" | "PSK" | "ROS" | "RYA" | "SAM" | "SAR" | "SAK" | "SVE" | "SMO" | "TAM" | "TVE" | "TOM" | "TUL" | "TYU" | "ULY" | "KHE" | "CHE" | "YAR" | "MOW" | "SPE" | "SEV" | "YEV" | "NEN" | "KHM" | "CHU" | "YAN";
export type RegionInput = RegionCode | string | number;

export interface RegionMeta {
  readonly code: RegionCode;
  readonly isoCode: `RU-${string}`;
  readonly nameRu: string;
  readonly nameEn: string;
  readonly numericCodes: readonly number[];
  readonly aliases: readonly string[];
}

export type IRegionMeta = RegionMeta;

export type FlagImageAttributeValue = string | number | boolean | null | undefined;

export interface FlagImageOptions {
  readonly alt?: string;
  readonly decoding?: "async" | "auto" | "sync";
  readonly loading?: "eager" | "lazy";
  readonly className?: string;
  readonly title?: string;
  readonly id?: string;
  readonly width?: number;
  readonly height?: number;
  readonly style?: Partial<CSSStyleDeclaration>;
  readonly dataset?: Record<string, FlagImageAttributeValue>;
  readonly attributes?: Record<string, FlagImageAttributeValue>;
}

export type FlagImageFactory = (options?: FlagImageOptions) => HTMLImageElement;

export interface FlagModule {
  readonly src: string;
  readonly regionCode: RegionCode;
  readonly createImage: FlagImageFactory;
  readonly default: FlagImageFactory;
}

export type RegionFlagModule = FlagModule;
