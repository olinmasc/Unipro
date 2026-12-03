import { type ProductFamilyId } from "@/data/product-families";

export interface ProductFamilySchematicProps {
  familyId: ProductFamilyId;
  familyName: string;
}

/**
 * Clean orthographic engineering schematic illustrations for the 8 Phase 1 families.
 * Uniform 4:3 visual system on #FFFFFF with #ECE9E2 drafting grid and zero invented numbers.
 */
export function ProductFamilySchematic({
  familyId,
  familyName,
}: ProductFamilySchematicProps) {
  const patternId = `schematic-grid-${familyId}`;

  return (
    <svg
      viewBox="0 0 280 210"
      className="h-full w-full transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.03]"
      role="img"
      aria-label={`${familyName} orthographic technical schematic`}
    >
      <defs>
        <pattern
          id={patternId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#ECE9E2"
            strokeWidth="0.9"
          />
        </pattern>
      </defs>

      <rect width="280" height="210" fill="#FFFFFF" />
      <rect width="280" height="210" fill={`url(#${patternId})`} />

      {/* Horizontal datum centerline */}
      <line
        x1="20"
        y1="105"
        x2="260"
        y2="105"
        stroke="#A8AAA5"
        strokeWidth="0.9"
        strokeDasharray="8 4 2 4"
      />

      {familyId === "hex-bolts" && (
        <g>
          {/* End view: Hexagon */}
          <g transform="translate(64, 105)">
            <line
              x1="0"
              y1="-44"
              x2="0"
              y2="44"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <polygon
              points="0,-32 27.7,-16 27.7,16 0,32 -27.7,16 -27.7,-16"
              fill="#F5F3EE"
              stroke="#242522"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="0" r="23" fill="none" stroke="#242522" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="13" fill="none" stroke="#A8AAA5" strokeWidth="0.9" strokeDasharray="3 2" />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Side view: Hex bolt */}
          <g transform="translate(114, 105)">
            <rect x="0" y="-30" width="22" height="60" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <line x1="0" y1="-15" x2="22" y2="-15" stroke="#242522" strokeWidth="0.9" />
            <line x1="0" y1="15" x2="22" y2="15" stroke="#242522" strokeWidth="0.9" />
            <path d="M 22 -13 L 130 -13 L 135 -9 L 135 9 L 130 13 L 22 13 Z" fill="#FFFFFF" stroke="#242522" strokeWidth="1.4" />
            <line x1="56" y1="-13" x2="56" y2="13" stroke="#A8AAA5" strokeWidth="0.9" />
            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="66" y1="-13" x2="69" y2="13" />
              <line x1="76" y1="-13" x2="79" y2="13" />
              <line x1="86" y1="-13" x2="89" y2="13" />
              <line x1="96" y1="-13" x2="99" y2="13" />
              <line x1="106" y1="-13" x2="109" y2="13" />
              <line x1="116" y1="-13" x2="119" y2="13" />
              <line x1="126" y1="-13" x2="129" y2="13" />
            </g>
          </g>
        </g>
      )}

      {familyId === "allen-bolts" && (
        <g>
          {/* End view: Cylindrical cap + internal hex socket */}
          <g transform="translate(64, 105)">
            <line
              x1="0"
              y1="-44"
              x2="0"
              y2="44"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <circle cx="0" cy="0" r="29" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <polygon
              points="0,-15 13,-7.5 13,7.5 0,15 -13,7.5 -13,-7.5"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.3"
            />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Side view: Cylindrical socket cap screw */}
          <g transform="translate(114, 105)">
            <rect x="0" y="-29" width="28" height="58" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            {/* Hidden socket recess lines */}
            <path d="M 0 -13 L 15 -13 L 19 0 L 15 13 L 0 13" fill="none" stroke="#575953" strokeWidth="0.9" strokeDasharray="3 2" />
            <path d="M 28 -14 L 130 -14 L 135 -10 L 135 10 L 130 14 L 28 14 Z" fill="#FFFFFF" stroke="#242522" strokeWidth="1.4" />
            <line x1="62" y1="-14" x2="62" y2="14" stroke="#A8AAA5" strokeWidth="0.9" />
            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="72" y1="-14" x2="75" y2="14" />
              <line x1="82" y1="-14" x2="85" y2="14" />
              <line x1="92" y1="-14" x2="95" y2="14" />
              <line x1="102" y1="-14" x2="105" y2="14" />
              <line x1="112" y1="-14" x2="115" y2="14" />
              <line x1="122" y1="-14" x2="125" y2="14" />
            </g>
          </g>
        </g>
      )}

      {familyId === "csk-bolts" && (
        <g>
          {/* End view: Countersunk circle + internal hex */}
          <g transform="translate(64, 105)">
            <line
              x1="0"
              y1="-44"
              x2="0"
              y2="44"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <circle cx="0" cy="0" r="31" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <polygon
              points="0,-13 11.3,-6.5 11.3,6.5 0,13 -11.3,6.5 -11.3,-6.5"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.3"
            />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Side view: 90 deg conical head */}
          <g transform="translate(114, 105)">
            <polygon
              points="0,-31 20,-13 20,13 0,31"
              fill="#F5F3EE"
              stroke="#242522"
              strokeWidth="1.4"
            />
            <path d="M 0 -11 L 12 -11 L 15 0 L 12 11 L 0 11" fill="none" stroke="#575953" strokeWidth="0.9" strokeDasharray="3 2" />
            <path d="M 20 -13 L 130 -13 L 135 -9 L 135 9 L 130 13 L 20 13 Z" fill="#FFFFFF" stroke="#242522" strokeWidth="1.4" />
            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="36" y1="-13" x2="39" y2="13" />
              <line x1="48" y1="-13" x2="51" y2="13" />
              <line x1="60" y1="-13" x2="63" y2="13" />
              <line x1="72" y1="-13" x2="75" y2="13" />
              <line x1="84" y1="-13" x2="87" y2="13" />
              <line x1="96" y1="-13" x2="99" y2="13" />
              <line x1="108" y1="-13" x2="111" y2="13" />
              <line x1="120" y1="-13" x2="123" y2="13" />
            </g>
          </g>
        </g>
      )}

      {familyId === "button-head-screws" && (
        <g>
          {/* End view: Button dome + internal hex */}
          <g transform="translate(64, 105)">
            <line
              x1="0"
              y1="-44"
              x2="0"
              y2="44"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <circle cx="0" cy="0" r="30" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="22" fill="none" stroke="#A8AAA5" strokeWidth="0.8" />
            <polygon
              points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.3"
            />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Side view: Domed button head */}
          <g transform="translate(114, 105)">
            <path
              d="M 22 -30 C 4 -30 0 -16 0 0 C 0 16 4 30 22 30 Z"
              fill="#F5F3EE"
              stroke="#242522"
              strokeWidth="1.4"
            />
            <path d="M 2 -10 L 14 -10 L 14 10 L 2 10" fill="none" stroke="#575953" strokeWidth="0.9" strokeDasharray="3 2" />
            <path d="M 22 -13 L 130 -13 L 135 -9 L 135 9 L 130 13 L 22 13 Z" fill="#FFFFFF" stroke="#242522" strokeWidth="1.4" />
            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="38" y1="-13" x2="41" y2="13" />
              <line x1="50" y1="-13" x2="53" y2="13" />
              <line x1="62" y1="-13" x2="65" y2="13" />
              <line x1="74" y1="-13" x2="77" y2="13" />
              <line x1="86" y1="-13" x2="89" y2="13" />
              <line x1="98" y1="-13" x2="101" y2="13" />
              <line x1="110" y1="-13" x2="113" y2="13" />
              <line x1="122" y1="-13" x2="125" y2="13" />
            </g>
          </g>
        </g>
      )}

      {familyId === "grub-screws" && (
        <g>
          {/* End view: Threaded OD + internal hex */}
          <g transform="translate(64, 105)">
            <line
              x1="0"
              y1="-44"
              x2="0"
              y2="44"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <circle cx="0" cy="0" r="24" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="19" fill="none" stroke="#A8AAA5" strokeWidth="0.9" strokeDasharray="3 2" />
            <polygon
              points="0,-11 9.5,-5.5 9.5,5.5 0,11 -9.5,5.5 -9.5,-5.5"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.3"
            />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Side view: Headless set screw with chamfered point */}
          <g transform="translate(118, 105)">
            <path
              d="M 4 -18 L 116 -18 L 124 -11 L 124 11 L 116 18 L 4 18 L 0 14 L 0 -14 Z"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.4"
            />
            <path d="M 0 -9 L 18 -9 L 22 0 L 18 9 L 0 9" fill="#F5F3EE" stroke="#575953" strokeWidth="0.9" strokeDasharray="3 2" />
            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="28" y1="-18" x2="32" y2="18" />
              <line x1="40" y1="-18" x2="44" y2="18" />
              <line x1="52" y1="-18" x2="56" y2="18" />
              <line x1="64" y1="-18" x2="68" y2="18" />
              <line x1="76" y1="-18" x2="80" y2="18" />
              <line x1="88" y1="-18" x2="92" y2="18" />
              <line x1="100" y1="-18" x2="104" y2="18" />
              <line x1="112" y1="-18" x2="116" y2="18" />
            </g>
          </g>
        </g>
      )}

      {familyId === "hex-nuts" && (
        <g>
          {/* Front view: Hexagon with internal bore */}
          <g transform="translate(84, 105)">
            <line
              x1="0"
              y1="-50"
              x2="0"
              y2="50"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <polygon
              points="0,-38 32.9,-19 32.9,19 0,38 -32.9,19 -32.9,-19"
              fill="#F5F3EE"
              stroke="#242522"
              strokeWidth="1.4"
            />
            <circle cx="0" cy="0" r="28" fill="none" stroke="#242522" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="15" fill="#FFFFFF" stroke="#242522" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="18.5" fill="none" stroke="#A8AAA5" strokeWidth="0.9" strokeDasharray="3 2" />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Side view: Hex nut thickness & chamfer */}
          <g transform="translate(158, 105)">
            <rect x="0" y="-38" width="38" height="76" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <line x1="0" y1="-19" x2="38" y2="-19" stroke="#242522" strokeWidth="1" />
            <line x1="0" y1="19" x2="38" y2="19" stroke="#242522" strokeWidth="1" />
            {/* Hidden bore */}
            <line x1="0" y1="-15" x2="38" y2="-15" stroke="#575953" strokeWidth="0.9" strokeDasharray="3 2" />
            <line x1="0" y1="15" x2="38" y2="15" stroke="#575953" strokeWidth="0.9" strokeDasharray="3 2" />
          </g>
        </g>
      )}

      {familyId === "washers" && (
        <g>
          {/* Plain washer ring */}
          <g transform="translate(86, 105)">
            <line
              x1="0"
              y1="-48"
              x2="0"
              y2="48"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <circle cx="0" cy="0" r="34" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="16" fill="#FFFFFF" stroke="#242522" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Split spring washer + profile */}
          <g transform="translate(182, 105)">
            <line
              x1="0"
              y1="-48"
              x2="0"
              y2="48"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            {/* Split ring outer/inner */}
            <path
              d="M 27 -10 A 29 29 0 1 1 20 -21"
              fill="none"
              stroke="#242522"
              strokeWidth="9"
              strokeLinecap="butt"
            />
            <path
              d="M 27 -10 A 29 29 0 1 1 20 -21"
              fill="none"
              stroke="#F5F3EE"
              strokeWidth="6.5"
              strokeLinecap="butt"
            />
            <line x1="16" y1="-14" x2="30" y2="-22" stroke="#E87532" strokeWidth="1.2" />
          </g>
        </g>
      )}

      {familyId === "studs" && (
        <g>
          {/* End view */}
          <g transform="translate(52, 105)">
            <line
              x1="0"
              y1="-38"
              x2="0"
              y2="38"
              stroke="#A8AAA5"
              strokeWidth="0.9"
              strokeDasharray="6 3 2 3"
            />
            <circle cx="0" cy="0" r="16" fill="#F5F3EE" stroke="#242522" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="12.5" fill="none" stroke="#A8AAA5" strokeWidth="0.9" strokeDasharray="3 2" />
            <circle cx="0" cy="0" r="2.2" fill="#E87532" />
          </g>
          {/* Half / Full thread stud side view */}
          <g transform="translate(92, 105)">
            <path
              d="M 5 -14 L 155 -14 L 160 -10 L 160 10 L 155 14 L 5 14 L 0 10 L 0 -10 Z"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.4"
            />
            {/* Thread zones at both ends */}
            <line x1="56" y1="-14" x2="56" y2="14" stroke="#A8AAA5" strokeWidth="0.9" />
            <line x1="104" y1="-14" x2="104" y2="14" stroke="#A8AAA5" strokeWidth="0.9" />
            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="10" y1="-14" x2="13" y2="14" />
              <line x1="20" y1="-14" x2="23" y2="14" />
              <line x1="30" y1="-14" x2="33" y2="14" />
              <line x1="40" y1="-14" x2="43" y2="14" />
              <line x1="50" y1="-14" x2="53" y2="14" />
              <line x1="112" y1="-14" x2="115" y2="14" />
              <line x1="122" y1="-14" x2="125" y2="14" />
              <line x1="132" y1="-14" x2="135" y2="14" />
              <line x1="142" y1="-14" x2="145" y2="14" />
            </g>
          </g>
        </g>
      )}
    </svg>
  );
}
