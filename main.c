#define F_CPU 8000000UL
#include <avr/io.h>
#include <stdio.h>
#include <util/delay.h>

#define THRESHOLD 700
#define BAUD 9600
#define BAUDRATE ((F_CPU) / (BAUD * 16UL) - 1)

#define LCD_RS PC0 // Moved from PD0 to PC0
#define LCD_E PC1  // Moved from PD1 to PC1

// LCD Data pins stay on Port D
#define LCD_D4 PD2
#define LCD_D5 PD3
#define LCD_D6 PD4
#define LCD_D7 PD5

// Function prototypes
void ADC_init();
uint16_t ADC_read(uint8_t channel);
void UART_init();
void UART_tx(char data);
void UART_print(char *str);
void LCD_command(uint8_t cmd);
void LCD_data(char data);
void LCD_init();
void LCD_print(char *str);
void LCD_set_cursor(uint8_t row, uint8_t col);
void LCD_write_4bit(uint8_t data);

int main(void) {
  // 1. Configure LED
  DDRB |= (1 << PB0);
  DDRC |= (1 << LCD_RS) | (1 << LCD_E);
  DDRD |= (1 << LCD_D4) | (1 << LCD_D5) | (1 << LCD_D6) | (1 << LCD_D7);

  ADC_init();
  LCD_init();
  UART_init();

  char buffer[32];       // lCD Buffer
  char serialBuffer[32]; // The UART Buffer for the backend

  while (1) {
    uint16_t adcValue = ADC_read(0);

    LCD_set_cursor(0, 0);
    sprintf(buffer, "ADC: %4u", adcValue);
    LCD_print(buffer);

    LCD_set_cursor(1, 0);
    if (adcValue > THRESHOLD) {
      PORTB |= (1 << PB0);
      LCD_print("Status: ABUSE  ");

      sprintf(serialBuffer, "Data,%u,ABUSE\n", adcValue);
    } else {
      PORTB &= ~(1 << PB0);
      LCD_print("Status: Normal ");

      sprintf(serialBuffer, "Data,%u,NORMAL\n", adcValue);
    }

    UART_print(serialBuffer); // send the data to linux

    _delay_ms(1000);
  }
}

void UART_init() {
  UBRRL = BAUDRATE; // Set baud rate
  UBRRH = (BAUDRATE >> 8);
  UCSRB = (1 << TXEN) | (1 << RXEN); // Enable Transmitter and Receiver
  UCSRC = (1 << URSEL) | (1 << UCSZ1) | (1 << UCSZ0); // 8-bit data format
}

void UART_tx(char data) {
  while (!(UCSRA & (1 << UDRE)))
    ;         // Wait for empty buffer
  UDR = data; // Send data
}

void UART_print(char *str) {
  while (*str) {
    UART_tx(*str++);
  }
}

// ===================== ADC =====================
void ADC_init() {
  ADMUX = (1 << REFS0);
  ADCSRA = (1 << ADEN) | (1 << ADPS2) | (1 << ADPS1) | (1 << ADPS0);
}

uint16_t ADC_read(uint8_t channel) {
  ADMUX = (ADMUX & 0xF0) | (channel & 0x0F);
  ADCSRA |= (1 << ADSC);
  while (ADCSRA & (1 << ADSC))
    ;
  return ADC;
}

// ===================== LCD =====================
void LCD_init() {
  _delay_ms(50);
  LCD_write_4bit(0x03);
  _delay_ms(5);
  LCD_write_4bit(0x03);
  _delay_us(150);
  LCD_write_4bit(0x03);
  _delay_ms(1);
  LCD_write_4bit(0x02);
  _delay_ms(1);

  LCD_command(0x28);
  LCD_command(0x0C); // Display on curosr off
  LCD_command(0x06);
  LCD_command(0x01); // clears the entire sceen
  _delay_ms(5);
}

void LCD_command(uint8_t cmd) {
  // CHANGED: Use PORTC for RS
  PORTC &= ~(1 << LCD_RS);
  LCD_write_4bit(cmd >> 4);
  LCD_write_4bit(cmd & 0x0F);
  _delay_ms(2);
}

void LCD_data(char data) {
  // CHANGED: Use PORTC for RS
  PORTC |= (1 << LCD_RS);
  LCD_write_4bit(data >> 4);
  LCD_write_4bit(data & 0x0F);
  _delay_ms(1);
}

void LCD_write_4bit(uint8_t data) {
  // 1. Handle Data Pins (Still on PORTD)
  PORTD &= ~((1 << LCD_D4) | (1 << LCD_D5) | (1 << LCD_D6) | (1 << LCD_D7));
  if (data & 0x01)
    PORTD |= (1 << LCD_D4);
  if (data & 0x02)
    PORTD |= (1 << LCD_D5);
  if (data & 0x04)
    PORTD |= (1 << LCD_D6);
  if (data & 0x08)
    PORTD |= (1 << LCD_D7);

  // 2. Handle Enable Pulse (CHANGED to PORTC)
  PORTC |= (1 << LCD_E);
  _delay_ms(1);
  PORTC &= ~(1 << LCD_E);
  _delay_ms(1);
}

void LCD_print(char *str) {
  while (*str) {
    LCD_data(*str++);
  }
}

void LCD_set_cursor(uint8_t row, uint8_t col) {
  uint8_t addr = (row == 0 ? 0x00 : 0x40) + col;
  LCD_command(0x80 | addr);
}
