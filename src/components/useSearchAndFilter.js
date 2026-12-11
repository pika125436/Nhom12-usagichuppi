import { useMemo, useState } from 'react';

export function normalizeText(str = '') {
  return str
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function useSearchAndFilter(items = [], defaultCategory = 'Tất Cả') {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory);

  const filteredItems = useMemo(() => {
    const query = normalizeText(searchQuery);

    return items.filter((item) => {
      const category = item.category || 'Khác';
      const matchesCategory =
        selectedCategory === 'Tất Cả' || category === selectedCategory;

      const searchable = normalizeText(
        `${item.name || ''} ${category} ${item.note || ''}`
      );
      const matchesQuery = !query || searchable.includes(query);

      return matchesCategory && matchesQuery;
    });
  }, [items, searchQuery, selectedCategory]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(defaultCategory);
  };

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filteredItems,
    resetFilters,
  };
}