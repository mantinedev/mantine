import { compareItems, rankItem, RankingInfo } from '@tanstack/match-sorter-utils';
import { constructFilterFn, sortFn_alphanumeric, FilterFn, SortFn } from '@tanstack/react-table';
import { DataGridFeatures } from '../table-features';

interface FuzzyFilterMeta {
  itemRank: RankingInfo;
}

export const fuzzyFilter: FilterFn<DataGridFeatures, any> = constructFilterFn({
  filter: (dataValue, filterValue, _row, _columnId, addMeta) => {
    const itemRank = rankItem(dataValue, filterValue);
    addMeta?.({ itemRank } as any);
    return itemRank.passed;
  },
});

export const fuzzySort: SortFn<DataGridFeatures, any> = (rowA, rowB, columnId) => {
  const rankA = (rowA.columnFiltersMeta[columnId] as FuzzyFilterMeta | undefined)?.itemRank;
  const rankB = (rowB.columnFiltersMeta[columnId] as FuzzyFilterMeta | undefined)?.itemRank;
  if (!rankA && rankB) {
    return 1;
  }
  if (rankA && !rankB) {
    return -1;
  }
  const dir = rankA && rankB ? compareItems(rankA, rankB) : 0;
  return dir === 0 ? sortFn_alphanumeric(rowA, rowB, columnId) : dir;
};
