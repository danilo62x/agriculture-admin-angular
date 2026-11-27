import { Injectable } from '@angular/core';

export interface MenuItem {
  label: string;
  icon: string;
  href?: string;
  children?: MenuItem[];
  badge?: string;
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  readonly sections: MenuSection[] = [
    {
      title: 'Principal',
      items: [
        { label: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
        { label: 'Talhões', icon: 'map-pin', href: '/talhoes' },
      ],
    },
    {
      title: 'Produção',
      items: [
        { label: 'Culturas', icon: 'leaf', href: '/culturas' },
        { label: 'Colheitas', icon: 'wheat', href: '/colheitas' },
        { label: 'Rebanho', icon: 'users', href: '/rebanho' },
      ],
    },
    {
      title: 'Suprimentos',
      items: [
        { label: 'Insumos', icon: 'flask', href: '/insumos' },
      ],
    },
    {
      title: 'Conta',
      items: [
        { label: 'Perfil', icon: 'user', href: '/profile' },
        { label: 'Configurações', icon: 'settings', href: '/settings' },
      ],
    },
  ];
}
