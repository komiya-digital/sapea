import { describe, it, expect } from 'vitest';
import { orderService } from '@/services/orderService';
import type { CartItem } from '@/types/models';

describe('Order Splitting & Multi-Vendor Fulfillment', () => {
  const sampleItems: CartItem[] = [
    {
      productId: 'prod-wax-1',
      sellerId: 'seller-cocody',
      sellerName: 'Atelier Cocody Wax',
      name: 'Robe Soleil',
      price: 25000,
      size: 'M',
      color: 'Jaune Ocre',
      image: 'https://example.com/robe.jpg',
      quantity: 2,
      stockAvailable: 10,
    },
    {
      productId: 'prod-shoes-1',
      sellerId: 'seller-plateau',
      sellerName: 'Maroquinerie Plateau',
      name: 'Mocassins Cuir',
      price: 40000,
      size: '42',
      color: 'Noir',
      image: 'https://example.com/chaussures.jpg',
      quantity: 1,
      stockAvailable: 5,
    },
  ];

  it('découpe automatiquement le panier en sous-commandes distinctes par marchand', async () => {
    const result = await orderService.createOrder({
      buyerId: 'buyer-test-1',
      delivery: {
        fullName: 'Kouassi Jean',
        phone: '+225 07 12 34 56 78',
        commune: 'Marcory',
        addressDetails: 'Rue des Majorettes, Villa 4',
      },
      paymentMethod: 'wave',
      items: sampleItems,
    });

    expect(result.error).toBeUndefined();
    expect(result.order).toBeDefined();

    const order = result.order!;
    expect(order.sub_orders).toBeDefined();
    expect(order.sub_orders?.length).toBe(2);

    // Vérification du vendeur 1 (Atelier Cocody Wax)
    const subOrderCocody = order.sub_orders?.find((so) => so.seller_id === 'seller-cocody');
    expect(subOrderCocody).toBeDefined();
    expect(subOrderCocody?.eligible_amount_xof).toBe(50000);
    expect(subOrderCocody?.delivery_fee_xof).toBe(1500); // Forfait livraison par boutique
    expect(subOrderCocody?.total_amount_xof).toBe(51500);
    // Commission 12% sur 50 000 = 6 000 FCFA (hors livraison)
    expect(subOrderCocody?.commission_amount_xof).toBe(6000);

    // Vérification du vendeur 2 (Maroquinerie Plateau)
    const subOrderPlateau = order.sub_orders?.find((so) => so.seller_id === 'seller-plateau');
    expect(subOrderPlateau).toBeDefined();
    expect(subOrderPlateau?.eligible_amount_xof).toBe(40000);
    expect(subOrderPlateau?.delivery_fee_xof).toBe(1500);
    expect(subOrderPlateau?.total_amount_xof).toBe(41500);
    // Commission 12% sur 40 000 = 4 800 FCFA (hors livraison)
    expect(subOrderPlateau?.commission_amount_xof).toBe(4800);

    // Montant global commande = (50 000 + 1 500) + (40 000 + 1 500) = 93 000 FCFA
    expect(order.total_amount_xof).toBe(93000);
  });

  it('refuse la création d une commande avec un panier vide', async () => {
    const result = await orderService.createOrder({
      buyerId: 'buyer-test-1',
      delivery: {
        fullName: 'Test',
        phone: '+225 07 00 00 00 00',
        commune: 'Yopougon',
        addressDetails: 'Quartier Maroc',
      },
      paymentMethod: 'cash_on_delivery',
      items: [],
    });

    expect(result.error).toBeDefined();
    expect(result.error?.message).toContain('vide');
  });
});
