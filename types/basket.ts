// One product in the inquiry basket, as saved in the browser (localStorage).
//
// We keep a small copy of the product's details (name, photo, MOQ, price...)
// so the basket page can show everything without asking the database again.
// This copy can get old (e.g. the owner changes a price), and anyone can edit
// their own localStorage, so it is ONLY for display. When the inquiry is sent
// (Step 8), the server looks up every product again and checks the quantities.
export type BasketItem = {
  productId: number;
  slug: string;
  name: string;
  imageUrl: string | null; // main photo, null when the product has no photos
  moq: number; // minimum order quantity, in pieces
  lotSize: number; // pieces per lot
  priceMinPaise: number | null;
  priceMaxPaise: number | null;
  contactForPrice: boolean;
  quantity: number; // pieces the buyer wants: at least moq, in steps of lotSize
};
