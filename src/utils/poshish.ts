/**
 * Custom poshish (seat covers) is made to order. The owner's terms, 25 Dec 2026: a set is ready
 * to send or fit 3 to 5 days after the order.
 *
 * One place for the days and the wording. The product page reads it for the visible line and
 * for the handling time in its structured data; the home FAQ and the seat covers collection
 * page read it for their sentences. public/llms.txt repeats the fact by hand: change it too.
 */
export const POSHISH_READY_DAYS = { min: 3, max: 5 } as const;

const READY_IN = `${POSHISH_READY_DAYS.min} to ${POSHISH_READY_DAYS.max} days`;

/** Short line for the price block of a seat cover product page. */
export const POSHISH_MADE_TO_ORDER = `Made to order: ready to send or fit in ${READY_IN} after your order.`;

/** The same fact as the end of a sentence: "Each set is ...", "Poshish is ...". No full stop. */
export const POSHISH_MADE_TO_ORDER_PHRASE = `made to order and is ready to send or fit in ${READY_IN} after your order`;
