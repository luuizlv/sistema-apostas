import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from datetime import datetime, date
import re
import locale

# Set locale for Portuguese month names
try:
    locale.setlocale(locale.LC_TIME, 'pt_BR.UTF-8')
except:
    try:
        locale.setlocale(locale.LC_TIME, 'Portuguese_Brazil.1252')
    except:
        pass

# Configure page
st.set_page_config(
    page_title="Gerenciador de Apostas",
    page_icon="🎯",
    layout="wide"
)

# Custom CSS for improved modern UI
st.markdown("""
<style>
    .main {
        padding-top: 1rem;
        background-color: #f5f5f5;
    }
    
    .block-container {
        padding: 1rem 2rem;
    }
    
    .stMetric {
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        border: 1px solid #dee2e6;
        padding: 1rem;
        border-radius: 0.5rem;
        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }
    
    .profit-positive {
        background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
        border: 1px solid #28a745;
        border-left: 4px solid #28a745;
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        margin: 0.25rem 0;
        box-shadow: 0 2px 4px rgba(40,167,69,0.2);
    }
    
    .profit-negative {
        background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
        border: 1px solid #dc3545;
        border-left: 4px solid #dc3545;
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        margin: 0.25rem 0;
        box-shadow: 0 2px 4px rgba(220,53,69,0.2);
    }
    
    .summary-card {
        background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
        padding: 1.5rem;
        border-radius: 1rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        border: 1px solid #e9ecef;
        margin: 1rem 0;
    }
    
    .bet-form {
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        padding: 2rem;
        border-radius: 1rem;
        border: 2px solid #007bff;
        margin-bottom: 2rem;
        box-shadow: 0 4px 12px rgba(0,123,255,0.15);
    }
    
    .stat-box {
        text-align: center;
        padding: 1rem;
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        border-radius: 0.75rem;
        box-shadow: 0 3px 6px rgba(0,0,0,0.08);
        border: 1px solid #dee2e6;
        margin: 0.5rem 0;
    }
    
    .today-bets {
        background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.75rem;
        margin: 1rem 0;
        box-shadow: 0 4px 8px rgba(0,123,255,0.3);
        border: none;
    }
    
    .stSelectbox > div > div {
        background-color: white !important;
    }
    
    .stTextInput > div > div > input {
        background-color: white !important;
    }
    
    .stNumberInput > div > div > input {
        background-color: white !important;
    }
    
    .stTextArea > div > div > textarea {
        background-color: white !important;
    }
    
    /* Fix sidebar styling */
    .css-1d391kg {
        background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
    }
    
    /* Improved dataframe styling */
    .stDataFrame {
        background: white;
        border-radius: 0.5rem;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
</style>
""", unsafe_allow_html=True)

# Betting houses with their links
BETTING_HOUSES = {
    "BRX Bet": "https://brx.bet.br",
    "7Games": "https://7games.bet.br/pb",
    "Betão": "https://betao.bet.br/pb",
    "BullsBet": "https://bullsbet.bet.br",
    "R7 Bet": "https://r7.bet.br/pb",
    "SuperBet": "https://superbet.bet.br",
    "Papi Games": "https://papigames.bet.br",
    "B1Bet": "https://b1bet.bet.br",
    "OnaBet": "https://ona.bet.br/casino",
    "MMABet": "https://mmabet.bet.br",
    "7K Bet": "https://7k.bet.br",
    "Esportes da Sorte": "https://esportesdasorte.bet.br/ptb/bet/main",
    "DonaldBet": "https://donald.bet.br",
    "HiperBet": "https://hiper.bet.br/ptb/bet/main",
    "PixBet": "https://pix.bet.br",
    "ApostaTudo": "https://apostatudo.bet.br",
    "Bet da Sorte": "https://betdasorte.bet.br",
    "MultiBet": "https://multi.bet.br",
    "ObaBet": "https://obabet.bet.br",
    "Vai de Bet": "https://m.vaidebet.bet.br/ptb",
    "Jogão Bet": "https://jogao.bet.br",
    "Jogo de Ouro": "https://jogodeouro.bet.br/pt",
    "Rei do Pitaco": "https://reidopitaco.bet.br/betting",
    "Esportiva Bet": "https://esportiva.bet.br/",
    "BetPix365": "https://betpix365.bet.br/ptb/bet/main",
    "Up Bet": "https://up.bet.br/pt-BR",
    "BetFácil": "https://betfacil.bet",
    "Betano": "https://www.betano.bet.br/live/"
}

def initialize_session_state():
    """Initialize session state variables"""
    if 'bets_data' not in st.session_state:
        st.session_state.bets_data = pd.DataFrame(columns=[
            'Data', 'Valor_Apostado', 'Retorno', 'Lucro_Perda', 'Casa_Aposta', 'Descricao'
        ])
    
    if 'next_id' not in st.session_state:
        st.session_state.next_id = 1

def parse_date(date_input):
    """Parse date input and auto-complete with current month if needed"""
    if not date_input:
        return None
    
    date_str = str(date_input).strip()
    
    # If it's already a date object, return it
    if isinstance(date_input, date):
        return date_input
    
    # If only day is provided (1-2 digits), complete with current month
    if re.match(r'^\d{1,2}$', date_str):
        current_month = datetime.now().month
        current_year = datetime.now().year
        day = int(date_str)
        try:
            return date(current_year, current_month, day)
        except ValueError:
            return None
    
    # If dd/mm format
    if re.match(r'^\d{1,2}/\d{1,2}$', date_str):
        try:
            day, month = map(int, date_str.split('/'))
            current_year = datetime.now().year
            return date(current_year, month, day)
        except ValueError:
            return None
    
    # If dd/mm/yyyy format
    if re.match(r'^\d{1,2}/\d{1,2}/\d{4}$', date_str):
        try:
            day, month, year = map(int, date_str.split('/'))
            return date(year, month, day)
        except ValueError:
            return None
    
    return None

def calculate_profit_loss(bet_amount, return_amount):
    """Calculate profit/loss"""
    if pd.isna(bet_amount) or pd.isna(return_amount):
        return 0
    
    if bet_amount == 0:
        return 0
    
    if return_amount == 0:
        return -bet_amount
    
    profit = return_amount - bet_amount
    return profit

def format_currency(value):
    """Format currency values"""
    if pd.isna(value) or value == 0:
        return "R$ 0,00"
    return f"R$ {value:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')

def get_profit_color(profit):
    """Get color for profit/loss display"""
    if profit < 0:
        return "red"
    else:
        return "green"

def get_available_months():
    """Get list of available months from bets data with Portuguese names"""
    if st.session_state.bets_data.empty:
        return []
    
    month_names = {
        1: "Janeiro", 2: "Fevereiro", 3: "Março", 4: "Abril",
        5: "Maio", 6: "Junho", 7: "Julho", 8: "Agosto", 
        9: "Setembro", 10: "Outubro", 11: "Novembro", 12: "Dezembro"
    }
    
    dates = pd.to_datetime(st.session_state.bets_data['Data'])
    months_data = []
    
    for date in dates:
        month_year = f"{month_names[date.month]} {date.year}"
        period_key = f"{date.year}-{date.month:02d}"
        if (month_year, period_key) not in [(m[0], m[1]) for m in months_data]:
            months_data.append((month_year, period_key))
    
    # Sort by year-month descending (most recent first)
    months_data.sort(key=lambda x: x[1], reverse=True)
    return months_data

def filter_data_by_month(selected_filter, period_key=None):
    """Filter bets data by selected month or show all"""
    if selected_filter == "Geral" or st.session_state.bets_data.empty:
        return st.session_state.bets_data
    
    if period_key:
        try:
            year, month = period_key.split('-')
            year, month = int(year), int(month)
            dates = pd.to_datetime(st.session_state.bets_data['Data'])
            month_mask = (dates.dt.year == year) & (dates.dt.month == month)
            return st.session_state.bets_data[month_mask]
        except:
            return st.session_state.bets_data
    
    return st.session_state.bets_data

def get_today_bets():
    """Get bets made today"""
    if st.session_state.bets_data.empty:
        return pd.DataFrame()
    
    today = date.today()
    dates = pd.to_datetime(st.session_state.bets_data['Data']).dt.date
    today_mask = dates == today
    return st.session_state.bets_data[today_mask]

def main():
    st.title("🎯 Gerenciador de Apostas")
    st.markdown("---")
    
    initialize_session_state()
    
    # Sidebar for filtering
    with st.sidebar:
        st.markdown("### 📅 Filtros")
        
        available_months = get_available_months()
        
        if available_months:
            month_options = ["Geral"] + [month[0] for month in available_months]
            month_keys = [None] + [month[1] for month in available_months]
            
            selected_index = st.selectbox(
                "Selecionar período:",
                range(len(month_options)),
                format_func=lambda x: month_options[x],
                index=0
            )
            
            selected_filter = month_options[selected_index]
            selected_key = month_keys[selected_index] if selected_index > 0 else None
        else:
            selected_filter = "Geral"
            selected_key = None
        
        st.markdown("---")
        
        # Initialize confirmation state
        if 'confirm_clear' not in st.session_state:
            st.session_state.confirm_clear = False
        
        # Clear data button with confirmation
        if not st.session_state.confirm_clear:
            if st.button("🗑️ Limpar Todos os Dados", type="secondary", use_container_width=True):
                st.session_state.confirm_clear = True
                st.rerun()
        else:
            st.markdown("**Tem certeza que deseja limpar todos os dados?**")
            col1, col2 = st.columns(2)
            with col1:
                if st.button("✅ Sim", type="primary", use_container_width=True):
                    if st.session_state.bets_data.empty:
                        st.warning("Não há dados para limpar")
                    else:
                        st.session_state.bets_data = pd.DataFrame(columns=[
                            'Data', 'Valor_Apostado', 'Retorno', 'Lucro_Perda', 'Casa_Aposta', 'Descricao'
                        ])
                        st.success("Dados limpos com sucesso!")
                    st.session_state.confirm_clear = False
                    st.rerun()
            with col2:
                if st.button("❌ Não", use_container_width=True):
                    st.session_state.confirm_clear = False
                    st.rerun()
    
    # Main content area
    # New bet form at the top with modern styling
    st.markdown('<div class="bet-form">', unsafe_allow_html=True)
    st.markdown("### ➕ Nova Aposta")
    
    # First row of inputs
    col1, col2, col3, col4 = st.columns([2, 2, 2, 3])
    
    with col1:
        date_input = st.text_input("Data", placeholder="Ex: 15 ou 15/08", help="Digite apenas o dia ou dd/mm")
    
    with col2:
        bet_amount = st.number_input("Valor Apostado (R$)", min_value=0.0, step=0.01, format="%.2f", help="Valor que você apostou")
    
    with col3:
        return_amount = st.number_input("Retorno (R$)", min_value=0.0, step=0.01, format="%.2f", help="Valor que recebeu de volta")
    
    with col4:
        betting_house = st.selectbox("Casa de Aposta", [""] + list(BETTING_HOUSES.keys()), help="Selecione onde fez a aposta")
    
    # Second row for description
    description_input = st.text_area("Descrição da Aposta", placeholder="Ex: Flamengo x Palmeiras - Over 2.5 gols", help="Descreva sua aposta (opcional)", max_chars=200)
    
    col_btn1, col_btn2 = st.columns([1, 5])
    with col_btn1:
        if st.button("➕ Adicionar", type="primary", use_container_width=True):
            parsed_date = parse_date(date_input)
            
            if parsed_date and bet_amount > 0 and betting_house:
                profit_loss = calculate_profit_loss(bet_amount, return_amount)
                
                new_bet = {
                    'Data': parsed_date,
                    'Valor_Apostado': bet_amount,
                    'Retorno': return_amount,
                    'Lucro_Perda': profit_loss,
                    'Casa_Aposta': betting_house,
                    'Descricao': description_input.strip() if description_input else ""
                }
                
                # Add to dataframe using _append for better performance
                new_bet_df = pd.DataFrame([new_bet])
                st.session_state.bets_data = pd.concat([
                    st.session_state.bets_data,
                    new_bet_df
                ], ignore_index=True)
                
                st.success("✅ Aposta adicionada com sucesso!")
                st.rerun()
            else:
                if not parsed_date:
                    st.error("❌ Data inválida. Use formato dd, dd/mm ou dd/mm/aaaa")
                elif bet_amount <= 0:
                    st.error("❌ Valor apostado deve ser maior que zero")
                elif not betting_house:
                    st.error("❌ Selecione uma casa de aposta")
    
    st.markdown('</div>', unsafe_allow_html=True)
    
    # Today's bets highlight
    today_bets = get_today_bets()
    if not today_bets.empty:
        st.markdown('<div class="today-bets">', unsafe_allow_html=True)
        today_profit = today_bets['Lucro_Perda'].sum()
        profit_text = f"Lucro: {format_currency(today_profit)}" if today_profit >= 0 else f"Perda: {format_currency(today_profit)}"
        st.markdown(f"**📅 Apostas de Hoje:** {len(today_bets)} apostas • {profit_text}")
        st.markdown('</div>', unsafe_allow_html=True)
    
    # Filter data based on selection
    filtered_data = filter_data_by_month(selected_filter, selected_key)
    
    # Content columns
    col1, col2 = st.columns([2, 1])
    
    with col1:
        st.header("📊 Tabela de Apostas")
        
        if not filtered_data.empty:
            # Prepare display dataframe and sort by date (most recent first)
            display_df = filtered_data.copy().sort_values('Data', ascending=False)
            
            # Format dates safely
            display_df['Data'] = display_df['Data'].apply(lambda x: x.strftime('%d/%m/%Y') if pd.notna(x) else '')
            display_df['Valor_Apostado'] = display_df['Valor_Apostado'].apply(format_currency)
            display_df['Retorno'] = display_df['Retorno'].apply(format_currency)
            
            # Create profit/loss column with colors
            profit_loss_formatted = []
            for idx, row in filtered_data.iterrows():
                profit = row['Lucro_Perda']
                formatted_value = format_currency(profit)
                profit_loss_formatted.append(formatted_value)
            
            display_df['Lucro_Perda'] = profit_loss_formatted
            
            # Create clickable links for betting houses
            betting_house_links = []
            for house in display_df['Casa_Aposta']:
                if house in BETTING_HOUSES:
                    link = f"[{house}]({BETTING_HOUSES[house]})"
                    betting_house_links.append(link)
                else:
                    betting_house_links.append(house)
            
            display_df['Casa_Aposta'] = betting_house_links

            
            # Display table
            st.dataframe(
                display_df,
                column_config={
                    "Data": "Data",
                    "Valor_Apostado": "Valor Apostado",
                    "Retorno": "Retorno",
                    "Lucro_Perda": "Lucro/Perda",
                    "Casa_Aposta": st.column_config.LinkColumn("Casa de Aposta"),
                    "Descricao": "Descrição"
                },
                hide_index=True,
                use_container_width=True
            )
            
            # Color-coded profit/loss summary (ordered by most recent)
            st.markdown("### 📈 Resumo das Apostas")
            
            # Sort filtered data by date (most recent first)
            sorted_data = filtered_data.sort_values('Data', ascending=False)
            
            # Create columns for each bet with color coding
            for idx, row in sorted_data.iterrows():
                profit = row['Lucro_Perda']
                color = get_profit_color(profit)
                formatted_profit = format_currency(profit)
                profit_bg_class = "profit-positive" if profit >= 0 else "profit-negative"
                
                # Include description if available
                description = row.get('Descricao', '')
                description_text = f"<br><small><em>{description}</em></small>" if description else ""
                
                st.markdown(
                    f'<div class="{profit_bg_class}" style="margin: 0.25rem 0; padding: 0.75rem;">'
                    f"**{row['Data'].strftime('%d/%m/%Y')} - {row['Casa_Aposta']}**: "
                    f"<span style='color: {color}; font-weight: bold;'>{formatted_profit}</span>"
                    f"{description_text}"
                    f'</div>',
                    unsafe_allow_html=True
                )
        else:
            if st.session_state.bets_data.empty:
                st.info("Nenhuma aposta registrada ainda. Use o formulário acima para adicionar apostas.")
            else:
                st.info("Nenhuma aposta encontrada para o período selecionado.")
    
    with col2:
        period_title = selected_filter if selected_filter != "Geral" else "Geral"
        st.markdown('<div class="summary-card">', unsafe_allow_html=True)
        st.markdown(f"### 💰 Resumo - {period_title}")
        
        if not filtered_data.empty:
            # Calculate totals for filtered data
            total_bet = filtered_data['Valor_Apostado'].sum()
            total_return = filtered_data['Retorno'].sum()
            net_profit = filtered_data['Lucro_Perda'].sum()
            
            # Calculate ROI
            roi = (net_profit / total_bet * 100) if total_bet > 0 else 0
            
            # Compact metrics display
            col_a, col_b = st.columns(2)
            with col_a:
                st.markdown(f"**Apostado:** {format_currency(total_bet)}", help="Total investido em apostas")
            with col_b:
                st.markdown(f"**Retorno:** {format_currency(total_return)}", help="Total recebido de volta")
            
            # Highlight profit with larger display
            profit_color = get_profit_color(net_profit)
            profit_bg_class = "profit-positive" if net_profit >= 0 else "profit-negative"
            
            st.markdown(f'<div class="{profit_bg_class}">', unsafe_allow_html=True)
            st.markdown(
                f"### **💵 LUCRO:** <span style='color: {profit_color}; font-size: 1.5em; font-weight: bold;'>{format_currency(net_profit)}</span>",
                unsafe_allow_html=True
            )
            st.markdown('</div>', unsafe_allow_html=True)
            
            roi_color = get_profit_color(roi)
            st.markdown(
                f"**📈 ROI:** <span style='color: {roi_color}; font-size: 1.2em; font-weight: bold;'>{roi:.2f}%</span>",
                unsafe_allow_html=True
            )
            
            
            st.markdown("---")
            
            # Daily profit chart
            st.markdown("### 📊 Lucro Diário")
            
            if len(filtered_data) > 0:
                # Group by date and sum profits
                daily_profits = filtered_data.groupby('Data')['Lucro_Perda'].sum().reset_index()
                daily_profits = daily_profits.sort_values('Data')
                
                # Create matplotlib chart with modern styling
                fig, ax = plt.subplots(figsize=(10, 5))
                fig.patch.set_facecolor('white')
                
                # Color bars based on profit/loss - green for profit, red for loss
                colors = ['#dc3545' if profit < 0 else '#28a745' for profit in daily_profits['Lucro_Perda']]
                
                bars = ax.bar(daily_profits['Data'], daily_profits['Lucro_Perda'], 
                             color=colors, alpha=0.8, edgecolor='white', linewidth=1)
                
                ax.set_title(f'Lucro/Perda Diário - {period_title}', fontsize=14, fontweight='bold', color='#2c3e50')
                ax.set_xlabel('Data', fontsize=11, color='#495057')
                ax.set_ylabel('Lucro/Perda (R$)', fontsize=11, color='#495057')
                ax.grid(True, alpha=0.2, linestyle='-', linewidth=0.5)
                ax.set_facecolor('#fafafa')
                
                # Format x-axis dates
                ax.xaxis.set_major_formatter(mdates.DateFormatter('%d/%m'))
                if len(daily_profits) <= 10:
                    ax.xaxis.set_major_locator(mdates.DayLocator(interval=1))
                else:
                    ax.xaxis.set_major_locator(mdates.DayLocator(interval=max(1, len(daily_profits)//8)))
                plt.xticks(rotation=45, fontsize=9)
                plt.yticks(fontsize=9)
                
                # Add value labels on bars
                for bar, value in zip(bars, daily_profits['Lucro_Perda']):
                    height = bar.get_height()
                    if len(daily_profits) > 0 and max(abs(daily_profits['Lucro_Perda'])) > 0:
                        offset = 0.02 * max(abs(daily_profits['Lucro_Perda']))
                        ax.text(bar.get_x() + bar.get_width()/2., 
                               height + (offset if height >= 0 else -offset),
                               f'R${value:.0f}', ha='center', 
                               va='bottom' if height >= 0 else 'top', 
                               fontsize=8, fontweight='bold')
                
                plt.tight_layout()
                st.pyplot(fig)
                
                # Statistics in modern card layout
                st.markdown("### 📊 Estatísticas do Período")
                
                winning_days = len(daily_profits[daily_profits['Lucro_Perda'] > 0])
                losing_days = len(daily_profits[daily_profits['Lucro_Perda'] < 0])
                break_even_days = len(daily_profits[daily_profits['Lucro_Perda'] == 0])
                
                col_a, col_b, col_c = st.columns(3)
                with col_a:
                    st.markdown('<div class="stat-box">', unsafe_allow_html=True)
                    st.metric("📈 Dias Positivos", winning_days, delta=None)
                    st.markdown('</div>', unsafe_allow_html=True)
                with col_b:
                    st.markdown('<div class="stat-box">', unsafe_allow_html=True)
                    st.metric("📉 Dias Negativos", losing_days, delta=None)
                    st.markdown('</div>', unsafe_allow_html=True)
                with col_c:
                    st.markdown('<div class="stat-box">', unsafe_allow_html=True)
                    st.metric("➖ Dias Neutros", break_even_days, delta=None)
                    st.markdown('</div>', unsafe_allow_html=True)
        
            st.markdown('</div>', unsafe_allow_html=True)  # Close summary-card
        
        else:
            st.markdown('<div class="summary-card">', unsafe_allow_html=True)
            if st.session_state.bets_data.empty:
                st.info("💡 Adicione apostas para ver o resumo financeiro e gráficos.")
            else:
                st.info("🔍 Nenhuma aposta encontrada para o período selecionado.")
            st.markdown('</div>', unsafe_allow_html=True)

if __name__ == "__main__":
    main()
