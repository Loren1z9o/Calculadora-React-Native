import React, { useState } from 'react';
import { StyleSheet, View, StatusBar } from 'react-native';
import { PaperProvider, Text, Button, MD3DarkTheme } from 'react-native-paper';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#BB86FC',
    secondary: '#03DAC6',
    surface: '#1E1E2E',
    background: '#121212',
    surfaceVariant: '#2A2A3C',
    onSurface: '#FFFFFF',
    onSurfaceVariant: '#CAC4D0',
  },
};

export default function App() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const handleNumber = (num) => {
    if (waitingForOperand) {
      setDisplay(String(num));
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? String(num) : display + num);
    }
  };

  const handleDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const calculate = (left, right, op) => {
    switch (op) {
      case '+': return left + right;
      case '-': return left - right;
      case '*': return left * right;
      case '/': return right === 0 ? 'Erro' : left / right;
      default: return right;
    }
  };

  const handleOperator = (nextOperator) => {
    const currentValue = parseFloat(display);

    if (previousValue !== null && !waitingForOperand) {
      const result = calculate(previousValue, currentValue, operator);
      if (result === 'Erro') {
        setDisplay('Erro');
        setPreviousValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }
      setDisplay(String(parseFloat(result.toFixed(10))));
      setPreviousValue(result);
    } else {
      setPreviousValue(currentValue);
    }

    setOperator(nextOperator);
    setWaitingForOperand(true);
  };

  const handleEqual = () => {
    if (previousValue === null || operator === null) return;
    const currentValue = parseFloat(display);
    const result = calculate(previousValue, currentValue, operator);
    setDisplay(result === 'Erro' ? 'Erro' : String(parseFloat(result.toFixed(10))));
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  const handleClear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const handleBackspace = () => {
    if (waitingForOperand) return;
    if (display.length === 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handleToggleSign = () => {
    if (display === '0' || display === 'Erro') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  };

  const handlePercentage = () => {
    const value = parseFloat(display);
    setDisplay(String(parseFloat((value / 100).toFixed(10))));
  };

  const isActiveOp = (op) => operator === op && waitingForOperand;

  const getOperatorSymbol = () => {
    if (operator && waitingForOperand) {
      const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
      return `${previousValue} ${symbols[operator]}`;
    }
    return '';
  };

  const formatDisplay = (value) => {
    if (value === 'Erro') return 'Erro';
    if (value.length > 12) {
      const num = parseFloat(value);
      if (Math.abs(num) >= 1e12 || (Math.abs(num) < 1e-6 && num !== 0)) {
        return num.toExponential(5);
      }
      return value.slice(0, 12);
    }
    return value;
  };

  const NumBtn = ({ label }) => (
    <Button
      mode="contained-tonal"
      onPress={() => handleNumber(label)}
      style={styles.btnNum}
      labelStyle={styles.lblNum}
      contentStyle={styles.btnContent}
    >
      {label}
    </Button>
  );

  const OpBtn = ({ label, op }) => (
    <Button
      mode={isActiveOp(op) ? 'contained' : 'contained-tonal'}
      onPress={() => handleOperator(op)}
      style={styles.btnOp}
      labelStyle={styles.lblOp}
      contentStyle={styles.btnContent}
      buttonColor={isActiveOp(op) ? '#BB86FC' : undefined}
    >
      {label}
    </Button>
  );

  const SpecBtn = ({ label, onPress, icon }) => (
    <Button
      mode="elevated"
      onPress={onPress}
      style={styles.btnSpec}
      labelStyle={styles.lblSpec}
      contentStyle={styles.btnContent}
      icon={icon}
    >
      {label}
    </Button>
  );

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor="#121212" />

          <View style={styles.displayContainer}>
            <Text style={styles.operationText}>{getOperatorSymbol()}</Text>
            <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
              {formatDisplay(display)}
            </Text>
          </View>

          <View style={styles.buttonsContainer}>
            <View style={styles.row}>
              <SpecBtn label="C" onPress={handleClear} />
              <SpecBtn label="+/−" onPress={handleToggleSign} />
              <SpecBtn label="%" onPress={handlePercentage} />
              <OpBtn label="÷" op="/" />
            </View>

            <View style={styles.row}>
              <NumBtn label="7" />
              <NumBtn label="8" />
              <NumBtn label="9" />
              <OpBtn label="×" op="*" />
            </View>

            <View style={styles.row}>
              <NumBtn label="4" />
              <NumBtn label="5" />
              <NumBtn label="6" />
              <OpBtn label="−" op="-" />
            </View>

            <View style={styles.row}>
              <NumBtn label="1" />
              <NumBtn label="2" />
              <NumBtn label="3" />
              <OpBtn label="+" op="+" />
            </View>

            <View style={styles.row}>
              <SpecBtn label="" onPress={handleBackspace} icon="backspace-outline" />
              <NumBtn label="0" />
              <Button
                mode="contained-tonal"
                onPress={handleDecimal}
                style={styles.btnNum}
                labelStyle={styles.lblNum}
                contentStyle={styles.btnContent}
              >
                ,
              </Button>
              <Button
                mode="contained"
                onPress={handleEqual}
                style={styles.btnEqual}
                labelStyle={styles.lblEqual}
                contentStyle={styles.btnContent}
                buttonColor="#BB86FC"
              >
                =
              </Button>
            </View>
          </View>
        </SafeAreaView>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  displayContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  operationText: {
    color: '#888',
    fontSize: 20,
    marginBottom: 8,
    minHeight: 28,
  },
  displayText: {
    color: '#FFFFFF',
    fontSize: 56,
    fontWeight: '300',
  },
  buttonsContainer: {
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  btnContent: {
    height: 64,
    width: 76,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnNum: {
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#2A2A3C',
  },
  lblNum: {
    fontSize: 24,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  btnOp: {
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 4,
  },
  lblOp: {
    fontSize: 26,
    fontWeight: '500',
    color: '#BB86FC',
  },
  btnSpec: {
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#1E1E2E',
  },
  lblSpec: {
    fontSize: 20,
    fontWeight: '500',
    color: '#03DAC6',
  },
  btnEqual: {
    borderRadius: 16,
    flex: 1,
    marginHorizontal: 4,
  },
  lblEqual: {
    fontSize: 28,
    fontWeight: '600',
    color: '#121212',
  },
});