import { useId } from "react";
import { formats, wrapText, type Format, type Shot } from "@/lib/project";

function Botanical({
  x = 0,
  y = 0,
  scale = 1,
}: {
  x?: number;
  y?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M68 160Q60 81 101 14M70 135Q29 103 22 57M72 108Q110 94 139 50"
        stroke="#6b7d48"
        strokeWidth="3"
        fill="none"
      />
      <ellipse
        cx="83"
        cy="66"
        rx="17"
        ry="34"
        transform="rotate(25 83 66)"
        fill="#849458"
      />
      <ellipse
        cx="38"
        cy="87"
        rx="15"
        ry="32"
        transform="rotate(-34 38 87)"
        fill="#a0af72"
      />
      <ellipse
        cx="109"
        cy="91"
        rx="14"
        ry="29"
        transform="rotate(49 109 91)"
        fill="#b7c389"
      />
      <ellipse
        cx="99"
        cy="28"
        rx="12"
        ry="26"
        transform="rotate(24 99 28)"
        fill="#bac887"
      />
      <path d="M42 146h59l-8 47H49Z" fill="#b58b6d" />
      <path d="M42 146h59v8H42z" fill="#cca88c" />
    </g>
  );
}

function DemoApp({ variant }: { variant: number }) {
  return (
    <g fontFamily="Arial, sans-serif">
      <rect width="400" height="850" fill="#fbfaf5" />
      <text x="29" y="30" fontSize="11" fontWeight="700" fill="#293d35">
        9:41
      </text>
      <path d="M342 20v6m5-9v9m5-12v12" stroke="#293d35" strokeWidth="2" />
      <rect
        x="362"
        y="17"
        width="18"
        height="9"
        rx="2"
        stroke="#293d35"
        fill="none"
      />
      <rect x="364" y="19" width="13" height="5" rx="1" fill="#293d35" />
      <text
        x="28"
        y="83"
        fill="#2c4437"
        fontSize="26"
        fontFamily="Georgia, serif"
        fontStyle="italic"
      >
        sunday
      </text>
      <circle cx="360" cy="73" r="15" fill="#e9e8dc" />
      <text x="360" y="77" textAnchor="middle" fill="#657657" fontSize="10">
        JL
      </text>
      <text x="28" y="126" fontSize="9" letterSpacing="2" fill="#93978a">
        {variant === 2 ? "LOOK HOW FAR YOU’VE COME" : "TUESDAY, SEPTEMBER 15"}
      </text>
      <text
        x="28"
        y="167"
        fontFamily="Georgia, serif"
        fontSize="33"
        fill="#304737"
      >
        {variant === 1
          ? "Your daily rituals."
          : variant === 2
            ? "Growing, gently."
            : "A fresh little start."}
      </text>
      <text x="28" y="194" fontSize="11" fill="#93988a">
        {variant === 2
          ? "A little progress is still progress."
          : "There’s no hurry. This day is yours."}
      </text>
      {variant === 2 ? (
        <g>
          <rect
            x="25"
            y="223"
            width="350"
            height="235"
            rx="13"
            fill="#e9eedc"
          />
          <text x="48" y="259" fontSize="10" fill="#667450">
            YOUR MINDFUL MINUTES
          </text>
          <text x="48" y="311" fontSize="45" fill="#31462e">
            128
            <tspan fontSize="13" fill="#87916d">
              {" "}
              this week
            </tspan>
          </text>
          {[38, 62, 47, 86, 71, 99, 58].map((h, i) => (
            <g key={i}>
              <rect
                x={49 + i * 44}
                y={423 - h}
                width="22"
                height={h}
                rx="5"
                fill={i === 5 ? "#4d6339" : "#c2cda6"}
              />
              <text
                x={60 + i * 44}
                y="442"
                fontSize="8"
                textAnchor="middle"
                fill="#84916c"
              >
                {"MTWTFSS"[i]}
              </text>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect
            x="25"
            y="223"
            width="350"
            height="205"
            rx="13"
            fill="#e8ecd9"
          />
          <text x="47" y="259" fontSize="9" letterSpacing="1.4" fill="#7a855f">
            A MOMENT FOR YOU
          </text>
          <text
            x="47"
            y="297"
            fontSize="26"
            fontFamily="Georgia, serif"
            fill="#3c5030"
          >
            {variant === 1 ? "Little by little," : "Breathe in."}
          </text>
          <text
            x="47"
            y="329"
            fontSize="26"
            fontFamily="Georgia, serif"
            fill="#3c5030"
          >
            {variant === 1 ? "a little becomes a lot." : "Bloom out."}
          </text>
          <rect x="46" y="361" width="104" height="34" rx="17" fill="#4b6037" />
          <text x="98" y="382" textAnchor="middle" fontSize="10" fill="#fffef4">
            Take a moment →
          </text>
          <Botanical x={221} y={233} scale={0.85} />
        </g>
      )}
      <text
        x="28"
        y={variant === 2 ? 501 : 473}
        fontFamily="Georgia, serif"
        fontSize="22"
        fill="#344a38"
      >
        {variant === 2 ? "The little wins" : "Your little rituals"}
      </text>
      <text
        x="372"
        y={variant === 2 ? 499 : 471}
        textAnchor="end"
        fontSize="10"
        fill="#9aa08c"
      >
        View all ↗
      </text>
      {[
        "A glass of goodness",
        "A few quiet minutes",
        "Something to be grateful for",
      ].map((label, i) => (
        <g
          key={label}
          transform={`translate(0 ${i * 78 + (variant === 2 ? 525 : 496)})`}
        >
          <rect
            x="25"
            width="350"
            height="65"
            rx="10"
            fill={i === 0 ? "#f0f1e7" : "#ffffff"}
            stroke="#eceee5"
          />
          <rect
            x="39"
            y="13"
            width="38"
            height="38"
            rx="11"
            fill={["#e5e9d4", "#eee3d4", "#e5e3ef"][i]}
          />
          <text
            x="58"
            y="39"
            textAnchor="middle"
            fontSize="22"
            fill={["#7b8b5f", "#b58e64", "#9c8bb5"][i]}
          >
            {["◒", "☼", "✧"][i]}
          </text>
          <text x="90" y="27" fontSize="12" fill="#4e5d4b">
            {label}
          </text>
          <text x="90" y="45" fontSize="9" fill="#a1a594">
            {["Nourish your day", "Make a little space", "Find the good"][i]}
          </text>
          <circle
            cx="350"
            cy="32"
            r="8"
            stroke="#c7d0b8"
            fill={i === 0 ? "#899970" : "none"}
          />
          {i === 0 && (
            <path
              d="m346 32 3 3 5-6"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
            />
          )}
        </g>
      ))}
      <path d="M25 770H375" stroke="#e8ebdf" />
      {["Today", "Rituals", "Your growth"].map((label, i) => (
        <g key={label}>
          <circle
            cx={80 + i * 120}
            cy="793"
            r="7"
            fill={i === 0 ? "#7b8d60" : "none"}
            stroke="#9ba58b"
          />
          <text
            x={80 + i * 120}
            y="818"
            textAnchor="middle"
            fontSize="9"
            fill="#7d8870"
          >
            {label}
          </text>
        </g>
      ))}
      <rect x="146" y="839" width="108" height="4" rx="2" fill="#2b3029" />
    </g>
  );
}

export function ShotArtwork({
  shot,
  format = "iphone",
  className,
  id,
}: {
  shot: Shot;
  format?: Format;
  className?: string;
  id?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const spec = formats[format];
  const height = (600 * spec.height) / spec.width;
  if (shot.layout === "blank") {
    return (
      <svg
        id={id}
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 600 ${height}`}
        role="img"
        aria-label={shot.image ? "Screenshot only" : "Blank screen"}
      >
        <rect
          width="600"
          height={height}
          fill={shot.screenshotBackground ?? "#ffffff"}
        />
        {shot.image && (
          <image
            href={shot.image}
            width="600"
            height={height}
            preserveAspectRatio={
              shot.screenshotFit === "cover"
                ? "xMidYMid slice"
                : "xMidYMid meet"
            }
          />
        )}
      </svg>
    );
  }
  const editorial = shot.layout === "editorial";
  const bold = shot.layout === "bold";
  const size = shot.fontSize * (bold ? 1.08 : 1);
  const textWidth = 510;
  const titleLines = wrapText(
    shot.title,
    Math.floor(textWidth / (size * (editorial ? 0.45 : 0.53))),
  );
  const titleY = height < 900 ? 135 : 153;
  const titleBottom = titleY + (titleLines.length - 1) * size * 1.07;
  const subtitleLines = wrapText(shot.subtitle, 48);
  const subY = titleBottom + 40;
  const phoneY = Math.max(
    subY + subtitleLines.length * 23 + 58,
    height * (bold ? 0.37 : 0.35),
  );
  const phoneScale = (shot.deviceScale / 100) * (height < 900 ? 0.83 : 1.04);
  const rotation = editorial ? -7 : bold ? 7 : 0;
  const phoneX = 300 - 212 * phoneScale;
  return (
    <svg
      id={id}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      viewBox={`0 0 600 ${height}`}
      fill="none"
      role="img"
      aria-label={shot.title.replace(/\n/g, " ")}
    >
      <defs>
        <clipPath id={`art-${uid}`}>
          <rect width="600" height={height} />
        </clipPath>
        <clipPath id={`screen-${uid}`}>
          <rect width="400" height="850" rx={shot.frame ? 43 : 9} />
        </clipPath>
        <filter
          id={`shadow-${uid}`}
          x="-60%"
          y="-40%"
          width="220%"
          height="200%"
        >
          <feDropShadow
            dx="0"
            dy="18"
            stdDeviation="22"
            floodColor="#17231a"
            floodOpacity=".2"
          />
        </filter>
      </defs>
      <g clipPath={`url(#art-${uid})`}>
        <rect width="600" height={height} fill={shot.background} />
        {editorial && (
          <>
            <circle
              cx="595"
              cy={height * 0.57}
              r="245"
              stroke={shot.foreground}
              strokeOpacity=".09"
            />
            <circle
              cx="595"
              cy={height * 0.57}
              r="290"
              stroke={shot.foreground}
              strokeOpacity=".06"
            />
          </>
        )}
        {bold && (
          <circle
            cx="0"
            cy={height * 0.94}
            r="450"
            fill={shot.accent}
            opacity=".35"
          />
        )}
        <text
          x={editorial ? 46 : 300}
          y="76"
          textAnchor={editorial ? "start" : "middle"}
          fontFamily="Arial, sans-serif"
          fontSize="10"
          fontWeight="600"
          letterSpacing="2.7"
          fill={shot.foreground}
        >
          {shot.eyebrow}
        </text>
        <text
          x={editorial ? 43 : 300}
          y={titleY}
          textAnchor={editorial ? "start" : "middle"}
          fontFamily={editorial ? "Georgia, serif" : "Arial, sans-serif"}
          fontSize={size}
          letterSpacing={editorial ? "-2.4" : "-2.8"}
          fontWeight={editorial ? 400 : 700}
          fill={shot.foreground}
        >
          {titleLines.map((line, i) => (
            <tspan
              key={i}
              x={editorial ? 43 : 300}
              dy={i === 0 ? 0 : size * 1.07}
            >
              {line}
            </tspan>
          ))}
        </text>
        <text
          x={editorial ? 46 : 300}
          y={subY}
          textAnchor={editorial ? "start" : "middle"}
          fontFamily="Arial, sans-serif"
          fontSize="16"
          fill={shot.foreground}
          opacity=".7"
        >
          {subtitleLines.map((line, i) => (
            <tspan key={i} x={editorial ? 46 : 300} dy={i === 0 ? 0 : 23}>
              {line}
            </tspan>
          ))}
        </text>
        <g
          transform={`translate(${phoneX} ${phoneY}) scale(${phoneScale}) rotate(${rotation} 212 430)`}
        >
          <rect
            width="424"
            height="874"
            rx={shot.frame ? 56 : 15}
            fill={shot.frame ? "#2a2b28" : "white"}
            stroke={shot.frame ? "#77776a" : "none"}
            strokeWidth="2"
            filter={`url(#shadow-${uid})`}
          />
          <g transform="translate(12 12)" clipPath={`url(#screen-${uid})`}>
            {shot.image ? (
              <>
                <rect width="400" height="850" fill="#fff" />
                <image
                  href={shot.image}
                  width="400"
                  height="850"
                  preserveAspectRatio="xMidYMid slice"
                />
              </>
            ) : (
              <DemoApp variant={shot.demo} />
            )}
          </g>
          {shot.frame && (
            <>
              <rect
                x="158"
                y="23"
                width="108"
                height="27"
                rx="14"
                fill="#20211f"
              />
              <circle cx="250" cy="36" r="5" fill="#2e333b" />
              <rect
                x="-3"
                y="170"
                width="3"
                height="53"
                rx="1.5"
                fill="#77776a"
              />
              <rect
                x="424"
                y="218"
                width="3"
                height="75"
                rx="1.5"
                fill="#77776a"
              />
            </>
          )}
        </g>
        {editorial && (
          <g
            transform={`translate(523 ${phoneY - 5})`}
            stroke={shot.foreground}
            strokeWidth="2"
            opacity=".7"
          >
            <path d="M0-21V21M-21 0H21M-15-15 15 15M-15 15 15-15" />
          </g>
        )}
      </g>
    </svg>
  );
}
