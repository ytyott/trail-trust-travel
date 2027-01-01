/* Countries where Google ads need a consent message that Google has certified: the EU and its islands, Iceland, Liechtenstein, Norway,
   the United Kingdom and Switzerland. The Faroe Islands and Greenland are included to be safe. */
const CODES = new Set(('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH GI GG JE IM AX FO GL GF GP MQ RE YT MF').split(' '));
/* when the country isn't known, the careful answer is yes */
export const inEurope = context => { const c = context?.geo?.country?.code; return !c || CODES.has(c); };
