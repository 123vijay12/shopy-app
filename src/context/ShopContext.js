import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { shopService } from '../services/shopService';

const ShopContext = createContext(null);

export const ShopProvider = ({ children }) => {
  const [shop, setShop] = useState(null);
  const [shopId, setShopId] = useState(null);
  const [isLoadingShop, setIsLoadingShop] = useState(true);

  useEffect(() => {
    restoreShop();
  }, []);

  const restoreShop = async () => {
    try {
      const savedShopId = await AsyncStorage.getItem('shopId');
      const savedShop = await AsyncStorage.getItem('shopData');
      if (savedShopId && savedShop) {
        setShopId(Number(savedShopId));
        setShop(JSON.parse(savedShop));
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingShop(false);
    }
  };

  const loadShops = async () => {
    const shops = await shopService.getAllShops();
    if (shops && shops.length > 0) {
      await persistShop(shops[0]);
      return shops[0];
    }
    return null;
  };

  const persistShop = async (shopData) => {
    await AsyncStorage.setItem('shopId', String(shopData.id));
    await AsyncStorage.setItem('shopData', JSON.stringify(shopData));
    setShopId(shopData.id);
    setShop(shopData);
  };

  const createShop = async (data) => {
    const newShop = await shopService.createShop(data);
    await persistShop(newShop);
    return newShop;
  };

  const clearShop = async () => {
    await AsyncStorage.multiRemove(['shopId', 'shopData']);
    setShop(null);
    setShopId(null);
  };

  return (
    <ShopContext.Provider value={{ shop, shopId, isLoadingShop, loadShops, createShop, persistShop, clearShop }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
};
