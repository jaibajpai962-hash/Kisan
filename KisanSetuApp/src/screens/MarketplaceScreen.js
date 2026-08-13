import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Colors, Shadows } from '../theme';
import { apiGetMarket, apiGetLocations } from '../api';

export default function MarketplaceScreen() {
  const [locationMap,  setLocationMap]  = useState({});
  const [states,       setStates]       = useState([]);
  const [districts,    setDistricts]    = useState([]);
  const [crops,        setCrops]        = useState([]);
  const [records,      setRecords]      = useState([]);

  const [selState,    setSelState]    = useState('');
  const [selDistrict, setSelDistrict] = useState('');
  const [selCrop,     setSelCrop]     = useState('');

  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadLocations() {
    try {
      const d = await apiGetLocations();
      setLocationMap(d.locationMap || {});
      setStates(Object.keys(d.locationMap || {}).sort());
    } catch (_) {}
  }

  async function loadMarket(state = '', district = '', crop = '') {
    setLoading(true);
    try {
      const d = await apiGetMarket(state, district, crop);
      setRecords(d.records || []);
      if (!state) {
        setStates(d.states || []);
        setCrops(d.crops   || []);
      }
    } catch (_) {}
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => {
    loadLocations();
    loadMarket();
  }, []);

  function onStateChange(val) {
    setSelState(val);
    setSelDistrict('');
    setSelCrop('');
    const dists = locationMap[val] || [];
    setDistricts(dists.sort());
    loadMarket(val, '', '');
  }

  function onDistrictChange(val) {
    setSelDistrict(val);
    setSelCrop('');
    loadMarket(selState, val, '');
  }

  function onCropChange(val) {
    setSelCrop(val);
    loadMarket(selState, selDistrict, val);
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadMarket(selState, selDistrict, selCrop); }} tintColor={Colors.green} />}
    >
      {/* Filters */}
      <View style={styles.card}>
        <Text style={styles.filterTitle}>Filter Mandi Prices</Text>
        <DropdownRow label="State" selectedValue={selState} onValueChange={onStateChange}
          items={states} placeholder="-- All States --" />
        <DropdownRow label="District" selectedValue={selDistrict} onValueChange={onDistrictChange}
          items={districts} placeholder="-- All Districts --" disabled={!selState} />
        <DropdownRow label="Commodity" selectedValue={selCrop} onValueChange={onCropChange}
          items={crops} placeholder="-- All Commodities --" />
      </View>

      {/* Results count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>{records.length} market record{records.length !== 1 ? 's' : ''}</Text>
        {(selState || selDistrict || selCrop) && (
          <TouchableOpacity onPress={() => { setSelState(''); setSelDistrict(''); setSelCrop(''); loadMarket(); }}>
            <Text style={styles.clearBtn}>Clear filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.green} style={{ marginTop: 30 }} />
      ) : records.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📊</Text>
          <Text style={styles.emptyTitle}>No records found</Text>
          <Text style={styles.emptyDesc}>Try a different state, district or commodity.</Text>
        </View>
      ) : (
        records.map((r, i) => (
          <View key={i} style={styles.row}>
            <View style={styles.rowMain}>
              <Text style={styles.rowMandi}>{r.market || r.mandi || '—'}</Text>
              <Text style={styles.rowCommodity}>{r.commodity}</Text>
              <Text style={styles.rowLocation}>{[r.district, r.state].filter(Boolean).join(', ')}</Text>
            </View>
            <View style={styles.rowPrices}>
              <PriceCol label="Min"   value={r.min_price} color={Colors.info} />
              <PriceCol label="Modal" value={r.modal_price} color={Colors.green} bold />
              <PriceCol label="Max"   value={r.max_price} color={Colors.danger} />
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function DropdownRow({ label, selectedValue, onValueChange, items, placeholder, disabled }) {
  return (
    <View style={styles.dropdownWrap}>
      <Text style={styles.dropLabel}>{label}</Text>
      <View style={[styles.dropdown, disabled && { opacity: 0.5 }]}>
        <Picker selectedValue={selectedValue} onValueChange={onValueChange} enabled={!disabled}>
          <Picker.Item label={placeholder} value="" />
          {items.map(item => <Picker.Item key={item} label={item} value={item} />)}
        </Picker>
      </View>
    </View>
  );
}

function PriceCol({ label, value, color, bold }) {
  return (
    <View style={styles.priceCol}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={[styles.priceValue, { color }, bold && { fontWeight: '700' }]}>
        ₹{value ?? '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 16, paddingBottom: 40 },

  card:   { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginBottom: 14, ...Shadows.card },
  filterTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 10 },

  dropdownWrap: { marginBottom: 10 },
  dropLabel:    { fontSize: 12, fontWeight: '600', color: Colors.textMuted, marginBottom: 4 },
  dropdown:     { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, backgroundColor: Colors.bg, overflow: 'hidden' },

  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  resultsCount:  { fontSize: 13, color: Colors.textMuted, fontWeight: '500' },
  clearBtn:      { fontSize: 13, color: Colors.green, fontWeight: '600' },

  empty:      { alignItems: 'center', paddingVertical: 50 },
  emptyIcon:  { fontSize: 36, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  emptyDesc:  { fontSize: 13, color: Colors.textMuted, textAlign: 'center' },

  row:       { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginBottom: 10, ...Shadows.card },
  rowMain:   { marginBottom: 10 },
  rowMandi:  { fontSize: 14, fontWeight: '700', color: Colors.text },
  rowCommodity: { fontSize: 13, color: Colors.green, fontWeight: '600', marginTop: 2 },
  rowLocation:  { fontSize: 12, color: Colors.textMuted, marginTop: 2 },

  rowPrices:  { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 10 },
  priceCol:   { alignItems: 'center' },
  priceLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '500', marginBottom: 2 },
  priceValue: { fontSize: 15, fontWeight: '600' },
});
