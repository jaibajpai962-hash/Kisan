import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput,
} from 'react-native';
import { Colors, Shadows } from '../theme';

// Static scheme data (mirrors govschemes.html data)
const SCHEMES = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    benefit: '₹6,000/year in 3 equal installments directly to bank account.',
    eligibility: 'All landholding farmer families across India.',
    link: 'https://pmkisan.gov.in',
    tags: ['Financial Aid', 'Central'],
  },
  {
    id: 'pmfby',
    name: 'PMFBY — Pradhan Mantri Fasal Bima Yojana',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Crop insurance with very low premium (1.5–5%) covering natural calamities, pests & disease.',
    eligibility: 'All farmers growing notified crops in notified areas.',
    link: 'https://pmfby.gov.in',
    tags: ['Insurance', 'Central'],
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare / RBI',
    benefit: 'Short-term credit up to ₹3 lakh at 4% interest rate for crop cultivation needs.',
    eligibility: 'Farmers, tenant farmers, oral lessees, and sharecroppers.',
    link: 'https://www.nabard.org/content1.aspx?id=572',
    tags: ['Credit', 'Central'],
  },
  {
    id: 'smam',
    name: 'Sub-Mission on Agricultural Mechanisation (SMAM)',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Subsidy of 40–50% on agricultural machinery and equipment.',
    eligibility: 'Individual farmers, FPOs, cooperatives. SC/ST farmers get higher subsidy.',
    link: 'https://agrimachinery.nic.in',
    tags: ['Equipment', 'Subsidy', 'Central'],
  },
  {
    id: 'pmksy',
    name: 'PM Krishi Sinchayee Yojana (PMKSY)',
    type: 'central',
    dept: 'Ministry of Jal Shakti',
    benefit: 'Subsidy on drip/sprinkler irrigation. "More crop per drop" initiative.',
    eligibility: 'All categories of farmers. Priority to small and marginal farmers.',
    link: 'https://pmksy.gov.in',
    tags: ['Irrigation', 'Subsidy', 'Central'],
  },
  {
    id: 'nfsm',
    name: 'National Food Security Mission (NFSM)',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Subsidised seeds, nutrients, farm mechanisation for rice/wheat/pulses/coarse cereals.',
    eligibility: 'Farmers in selected districts notified under NFSM.',
    link: 'https://nfsm.gov.in',
    tags: ['Seeds', 'Subsidy', 'Central'],
  },
  {
    id: 'enam',
    name: 'eNAM — National Agriculture Market',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Online trading platform for agricultural commodities, better price discovery, reduced middlemen.',
    eligibility: 'All farmers with crops registered under APMC regulated markets.',
    link: 'https://www.enam.gov.in',
    tags: ['Market', 'Central'],
  },
  {
    id: 'paramparagat',
    name: 'Paramparagat Krishi Vikas Yojana (PKVY)',
    type: 'central',
    dept: 'Ministry of Agriculture & Farmers Welfare',
    benefit: '₹50,000/hectare over 3 years for organic farming, certification and marketing.',
    eligibility: 'Farmers willing to adopt organic farming in cluster groups of 50 acres.',
    link: 'https://pgsindia-ncof.gov.in/pkvy',
    tags: ['Organic', 'Subsidy', 'Central'],
  },
];

const ALL_TAGS = ['All', 'Central', 'Financial Aid', 'Insurance', 'Subsidy', 'Equipment', 'Credit', 'Irrigation', 'Market'];

export default function GovSchemesScreen() {
  const [query,      setQuery]      = useState('');
  const [activeTag,  setActiveTag]  = useState('All');

  const filtered = SCHEMES.filter(s => {
    const matchTag   = activeTag === 'All' || s.tags.includes(activeTag);
    const matchQuery = !query || s.name.toLowerCase().includes(query.toLowerCase()) || s.benefit.toLowerCase().includes(query.toLowerCase());
    return matchTag && matchQuery;
  });

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search schemes…"
          placeholderTextColor={Colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* Tag filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagScroll}>
        {ALL_TAGS.map(tag => (
          <TouchableOpacity
            key={tag}
            style={[styles.tag, activeTag === tag && styles.tagActive]}
            onPress={() => setActiveTag(tag)}
          >
            <Text style={[styles.tagText, activeTag === tag && styles.tagTextActive]}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.resultCount}>{filtered.length} scheme{filtered.length !== 1 ? 's' : ''}</Text>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📜</Text>
          <Text style={styles.emptyTitle}>No schemes match</Text>
          <Text style={styles.emptyDesc}>Try clearing the filter or search term.</Text>
        </View>
      ) : (
        filtered.map(scheme => <SchemeCard key={scheme.id} scheme={scheme} />)
      )}
    </ScrollView>
  );
}

function SchemeCard({ scheme }) {
  const [expanded, setExpanded] = useState(false);
  const typeColor = scheme.type === 'central' ? { bg: '#eaf1ff', text: Colors.info } : { bg: Colors.greenLight, text: Colors.green };

  return (
    <TouchableOpacity style={styles.card} onPress={() => setExpanded(e => !e)} activeOpacity={0.85}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.schemeName}>{scheme.name}</Text>
          <Text style={styles.schemeDept}>{scheme.dept}</Text>
        </View>
        <View style={[styles.typeBadge, { backgroundColor: typeColor.bg }]}>
          <Text style={[styles.typeBadgeText, { color: typeColor.text }]}>{scheme.type.toUpperCase()}</Text>
        </View>
      </View>

      <Text style={styles.benefitLabel}>Benefit</Text>
      <Text style={styles.benefitText}>{scheme.benefit}</Text>

      {expanded && (
        <>
          <Text style={styles.benefitLabel} mt={8}>Eligibility</Text>
          <Text style={styles.eligText}>{scheme.eligibility}</Text>
          <View style={styles.tagRow}>
            {scheme.tags.map(t => (
              <View key={t} style={styles.schemeTag}><Text style={styles.schemeTagText}>{t}</Text></View>
            ))}
          </View>
          <TouchableOpacity style={styles.applyBtn}>
            <Text style={styles.applyBtnText}>🔗 Apply on Official Portal</Text>
          </TouchableOpacity>
        </>
      )}

      <Text style={styles.expandHint}>{expanded ? '▲ Less' : '▼ More details'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 16, paddingBottom: 40 },

  searchBox:   { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 10, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, marginBottom: 12 },
  searchIcon:  { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: Colors.text },

  tagScroll: { marginBottom: 12 },
  tag:       { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: Colors.border, marginRight: 8, backgroundColor: Colors.surface },
  tagActive: { backgroundColor: Colors.green, borderColor: Colors.green },
  tagText:   { fontSize: 13, color: Colors.textMuted, fontWeight: '500' },
  tagTextActive: { color: '#fff' },

  resultCount: { fontSize: 13, color: Colors.textMuted, marginBottom: 12 },

  empty:      { alignItems: 'center', paddingVertical: 50 },
  emptyIcon:  { fontSize: 36, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  emptyDesc:  { fontSize: 13, color: Colors.textMuted, textAlign: 'center' },

  card:        { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, marginBottom: 12, ...Shadows.card },
  cardTop:     { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 10 },
  schemeName:  { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  schemeDept:  { fontSize: 11, color: Colors.textMuted },
  typeBadge:   { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeBadgeText: { fontSize: 10, fontWeight: '700' },
  benefitLabel:{ fontSize: 11, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', marginBottom: 3 },
  benefitText: { fontSize: 13, color: Colors.text, lineHeight: 18 },
  eligText:    { fontSize: 13, color: Colors.text, lineHeight: 18, marginTop: 8 },
  tagRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  schemeTag:   { backgroundColor: Colors.surfaceAlt, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  schemeTagText:{ fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
  applyBtn:    { marginTop: 12, borderWidth: 1, borderColor: Colors.gold, borderRadius: 8, padding: 10, alignItems: 'center' },
  applyBtnText:{ fontSize: 13, fontWeight: '600', color: Colors.gold },
  expandHint:  { fontSize: 12, color: Colors.green, marginTop: 10, fontWeight: '500' },
});
