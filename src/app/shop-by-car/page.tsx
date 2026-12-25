"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Car, RotateCcw, ShieldCheck, Plug, Wrench } from "lucide-react";
import { VEHICLE_DATABASE, VehicleMake, VehicleModel } from "@/data/vehicles";
import { ACTIVE_PRODUCTS_DATA, CATEGORIES_DATA, Product } from "@/data/products";
import { useVehicle } from "@/context/VehicleContext";
import { BUSINESS_CONFIG } from "@/config/business";
import { ProductCard } from "@/components/ProductCard";
import { ProductQuickViewModal } from "@/components/ProductQuickViewModal";
import { WhatsAppIcon } from "@/components/ui/icons";

const waUrl = (text: string) => `https://wa.me/${BUSINESS_CONFIG.whatsappRaw}?text=${encodeURIComponent(text)}`;

export default function ShopByCarPage() {
  const { selectedVehicle, setSelectedVehicle, clearVehicle, isCompatible } = useVehicle();

  // Local selection state for the make -> model flow
  const [selectedMake, setSelectedMake] = useState<VehicleMake | null>(() => {
    if (selectedVehicle?.make) {
      return VEHICLE_DATABASE.find((m) => m.name.toLowerCase() === selectedVehicle.make.toLowerCase()) || null;
    }
    return null;
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const handleSelectModel = (model: VehicleModel) => {
    if (!selectedMake) return;
    // No year: this page asks for make and model only. It used to save the newest year
    // (2025) for every car, which then went into order messages and the fit check.
    setSelectedVehicle({
      make: selectedMake.name,
      model: model.name,
    });
  };

  const handleResetCar = () => {
    clearVehicle();
    setSelectedMake(null);
  };

  // Products compatible with the selected vehicle
  const compatibleProducts = useMemo(() => {
    if (!selectedVehicle) return [];
    return ACTIVE_PRODUCTS_DATA.filter((product) => {
      if (selectedCategory !== "all" && product.category !== selectedCategory) return false;
      return isCompatible(product);
    });
  }, [selectedVehicle, selectedCategory, isCompatible]);

  const categoryName = CATEGORIES_DATA.find((c) => c.slug === selectedCategory)?.name || selectedCategory;

  return (
    <div className="ns-page">
      <header className="ns-pagehd">
        <div className="ns-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="ns-crumbs">
              <li><Link href="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><span aria-current="page">Shop by car</span></li>
            </ol>
          </nav>
          <h1 className="ns-h1">
            Shop by <em>Car</em>
          </h1>
          <i className="ns-drl" aria-hidden="true" />
          <p className="ns-pagehd__meta">
            {selectedVehicle ? (
              <>
                <b>{compatibleProducts.length}</b> {compatibleProducts.length === 1 ? "product" : "products"} for {selectedVehicle.make}{" "}
                {selectedVehicle.model} {selectedVehicle.year || ""}
              </>
            ) : (
              "Pick your make and model to see the accessories and LEDs that fit it."
            )}
          </p>
        </div>
      </header>

      <section className="ns-well" aria-label={selectedVehicle ? "Products for your car" : "Select your car"}>
        <div className="ns-wrap">
          {selectedVehicle ? (
            <>
              <div className="ns-panel ns-vbar">
                <Car className="ns-i" aria-hidden="true" />
                <div className="ns-vbar__txt">
                  <small>Your car</small>
                  <b>
                    {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year ? `(${selectedVehicle.year})` : ""}
                  </b>
                </div>
                <button type="button" className="ns-btn ns-btn--chrome ns-btn--sm" onClick={handleResetCar}>
                  <RotateCcw className="ns-i" aria-hidden="true" />
                  Change car
                </button>
                <a
                  className="ns-btn ns-btn--wa ns-btn--sm"
                  href={waUrl(
                    `Assalam-o-Alaikum Hasnain Auto, I am looking for custom accessories for my ${selectedVehicle.make} ${selectedVehicle.model}. What packages do you recommend?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon className="ns-i ns-i--f" />
                  Ask on WhatsApp
                </a>
              </div>

              {/* Category chips for the selected car */}
              <div className="ns-chiprow" role="group" aria-label="Filter by category">
                <button type="button" onClick={() => setSelectedCategory("all")} aria-pressed={selectedCategory === "all"}>
                  <span className={`ns-fchip${selectedCategory === "all" ? " is-on" : ""}`}>All accessories</span>
                </button>
                {CATEGORIES_DATA.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    aria-pressed={selectedCategory === cat.slug}
                  >
                    <span className={`ns-fchip${selectedCategory === cat.slug ? " is-on" : ""}`}>{cat.name}</span>
                  </button>
                ))}
              </div>

              {compatibleProducts.length === 0 ? (
                <div className="ns-empty">
                  <b>No products found</b>
                  <p>
                    Nothing listed for the {selectedVehicle.make} {selectedVehicle.model} in this category yet. Ask us on WhatsApp and we
                    will tell you what fits.
                  </p>
                  <div className="ns-empty__acts">
                    <button type="button" className="ns-btn ns-btn--ink" onClick={() => setSelectedCategory("all")}>
                      Clear filters
                    </button>
                    <a
                      className="ns-btn ns-btn--wa"
                      href={waUrl(
                        `Assalam-o-Alaikum Hasnain Auto, do you have ${selectedCategory === "all" ? "accessories" : categoryName} for ${selectedVehicle.make} ${selectedVehicle.model}?`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon className="ns-i ns-i--f" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <div data-reveal-each className="ns-grid ns-grid--wide mt-3">
                  {compatibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} compact />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="grid gap-8">
              {/* Step 1: make */}
              <div>
                <div className="ns-step-hd">
                  <h2 className="ns-grp-hd">1. Make</h2>
                  {selectedMake && <p className="ns-fnote">Selected: {selectedMake.name}</p>}
                </div>
                <div className="ns-pick">
                  {VEHICLE_DATABASE.map((make) => (
                    <button
                      key={make.slug}
                      type="button"
                      className="ns-opt"
                      onClick={() => setSelectedMake(make)}
                      aria-pressed={selectedMake?.slug === make.slug}
                    >
                      {make.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: model */}
              {selectedMake && (
                <div>
                  <div className="ns-step-hd">
                    <h2 className="ns-grp-hd">2. {selectedMake.name} model</h2>
                    <p className="ns-fnote">
                      {selectedMake.models.length} {selectedMake.models.length === 1 ? "model" : "models"}
                    </p>
                  </div>
                  <div className="ns-pick">
                    {selectedMake.models.map((model) => (
                      <button key={model.name} type="button" className="ns-opt ns-pick__model" onClick={() => handleSelectModel(model)}>
                        <small>{selectedMake.name}</small>
                        <b>{model.name}</b>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <ul className="ns-assure sm:grid-cols-3">
                <li>
                  <ShieldCheck className="ns-i" aria-hidden="true" />
                  Covers and mats cut to your car&apos;s pattern
                </li>
                <li>
                  <Plug className="ns-i" aria-hidden="true" />
                  LED kits in the socket your car uses (H4, H11, 9005, 9006)
                </li>
                <li>
                  <Wrench className="ns-i" aria-hidden="true" />
                  Fitting at our {BUSINESS_CONFIG.address.area} workshop
                </li>
              </ul>
            </div>
          )}
        </div>
      </section>

      {quickViewProduct && <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />}
    </div>
  );
}
