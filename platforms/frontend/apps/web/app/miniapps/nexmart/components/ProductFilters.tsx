'use client';

import React, { useState } from 'react';
import { SlidersHorizontal, Star, X, ChevronDown, ChevronUp } from 'lucide-react';

interface FilterSection {
  id: string;
  label: string;
  expanded: boolean;
}

interface ProductFiltersProps {
  categories: { id: string; name: string; count: number }[];
  brands: { id: string; name: string; count: number }[];
  priceRange: { min: number; max: number };
  onFilterChange: (filters: any) => void;
  className?: string;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  brands,
  priceRange,
  onFilterChange,
  className = ''
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRange);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [primeOnly, setPrimeOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [dealsOnly, setDealsOnly] = useState(false);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    categories: true,
    brands: true,
    price: true,
    rating: true,
    options: true
  });

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const toggleCategory = (categoryId: string) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];
    setSelectedCategories(updated);
    emitFilterChange({ categories: updated });
  };

  const toggleBrand = (brandId: string) => {
    const updated = selectedBrands.includes(brandId)
      ? selectedBrands.filter((id) => id !== brandId)
      : [...selectedBrands, brandId];
    setSelectedBrands(updated);
    emitFilterChange({ brands: updated });
  };

  const handlePriceChange = (key: 'min' | 'max', value: number) => {
    const updated = { ...selectedPriceRange, [key]: value };
    setSelectedPriceRange(updated);
    emitFilterChange({ priceRange: updated });
  };

  const handleRatingChange = (rating: number) => {
    const newRating = selectedRating === rating ? null : rating;
    setSelectedRating(newRating);
    emitFilterChange({ rating: newRating });
  };

  const emitFilterChange = (partial: any) => {
    onFilterChange({
      categories: selectedCategories,
      brands: selectedBrands,
      priceRange: selectedPriceRange,
      rating: selectedRating,
      primeOnly,
      inStockOnly,
      dealsOnly,
      ...partial
    });
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedBrands([]);
    setSelectedPriceRange(priceRange);
    setSelectedRating(null);
    setPrimeOnly(false);
    setInStockOnly(false);
    setDealsOnly(false);
    onFilterChange({
      categories: [],
      brands: [],
      priceRange,
      rating: null,
      primeOnly: false,
      inStockOnly: false,
      dealsOnly: false
    });
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    (selectedRating ? 1 : 0) +
    (primeOnly ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (dealsOnly ? 1 : 0) +
    (selectedPriceRange.min !== priceRange.min || selectedPriceRange.max !== priceRange.max ? 1 : 0);

  const FilterSectionHeader: React.FC<{ id: string; label: string }> = ({ id, label }) => (
    <button
      onClick={() => toggleSection(id)}
      className="w-full flex items-center justify-between py-3 text-gray-900 dark:text-gray-100 font-semibold"
    >
      <span>{label}</span>
      {expandedSections[id] ? (
        <ChevronUp className="w-4 h-4" />
      ) : (
        <ChevronDown className="w-4 h-4" />
      )}
    </button>
  );

  return (
    <aside className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-gray-500" />
          <span className="font-semibold text-gray-900 dark:text-gray-100">Filters</span>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 bg-yellow-400 text-black text-xs font-bold rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Clear all
          </button>
        )}
      </div>

      {/* Quick Options */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
        <FilterSectionHeader id="options" label="Quick Filters" />
        {expandedSections.options && (
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={primeOnly}
                onChange={(e) => {
                  setPrimeOnly(e.target.checked);
                  emitFilterChange({ primeOnly: e.target.checked });
                }}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">Prime Eligible</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  emitFilterChange({ inStockOnly: e.target.checked });
                }}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">In Stock Only</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={dealsOnly}
                onChange={(e) => {
                  setDealsOnly(e.target.checked);
                  emitFilterChange({ dealsOnly: e.target.checked });
                }}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">Deals Only</span>
            </label>
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
        <FilterSectionHeader id="categories" label="Categories" />
        {expandedSections.categories && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {categories.map((category) => (
              <label key={category.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.id)}
                  onChange={() => toggleCategory(category.id)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                  {category.name}
                </span>
                <span className="text-xs text-gray-400">({category.count})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Brands */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
        <FilterSectionHeader id="brands" label="Brands" />
        {expandedSections.brands && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {brands.map((brand) => (
              <label key={brand.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.id)}
                  onChange={() => toggleBrand(brand.id)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400 flex-1">
                  {brand.name}
                </span>
                <span className="text-xs text-gray-400">({brand.count})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
        <FilterSectionHeader id="price" label="Price Range" />
        {expandedSections.price && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  value={selectedPriceRange.min}
                  onChange={(e) => handlePriceChange('min', Number(e.target.value))}
                  placeholder="Min"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700"
                />
              </div>
              <span className="text-gray-400">-</span>
              <div className="flex-1">
                <input
                  type="number"
                  value={selectedPriceRange.max}
                  onChange={(e) => handlePriceChange('max', Number(e.target.value))}
                  placeholder="Max"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700"
                />
              </div>
            </div>
            <input
              type="range"
              min={priceRange.min}
              max={priceRange.max}
              value={selectedPriceRange.max}
              onChange={(e) => handlePriceChange('max', Number(e.target.value))}
              className="w-full accent-yellow-400"
            />
          </div>
        )}
      </div>

      {/* Rating */}
      <div>
        <FilterSectionHeader id="rating" label="Customer Rating" />
        {expandedSections.rating && (
          <div className="space-y-2">
            {[4, 3, 2, 1].map((rating) => (
              <label key={rating} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="rating-filter"
                  checked={selectedRating === rating}
                  onChange={() => handleRatingChange(rating)}
                  className="w-4 h-4 text-yellow-500 focus:ring-yellow-500"
                />
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="text-sm text-gray-600 dark:text-gray-400 ml-1">& Up</span>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};

export default ProductFilters;
